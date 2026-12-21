
import {
    applyIconSettings,
    enhanceIcon
} from '../engine/icon-system.js';

const $=id=>document.getElementById(id);
const defaults={
    iconSize:64,
    iconOpacity:85,
    iconEdge:62,
    iconReaction:35,
    iconRadius:24,
    iconGap:16,
    iconLift:4,
    iconPalette:'glauco',
    iconReactive:true
};

let config={...defaults};
let selected=null;

const ranges=[
    ['iconSize','Size',32,96],
    ['iconOpacity','Opacity',10,100],
    ['iconEdge','Edges',0,100],
    ['iconReaction','Reactivity',0,100],
    ['iconRadius','Light radius',8,48],
    ['iconGap','Spacing',4,32],
    ['iconLift','Hover lift',0,10]
];

function apply(){
    applyIconSettings($('workspace'),config);
}

function buildControls(){
    $('controls').replaceChildren();

    for(const [key,title,min,max] of ranges){
        const row=document.createElement('div');
        row.className='control';

        const label=document.createElement('label');
        label.htmlFor=key;

        const value=document.createElement('output');
        value.textContent=config[key];

        label.append(title,value);

        const input=document.createElement('input');
        input.type='range';
        input.id=key;
        input.min=min;
        input.max=max;
        input.value=config[key];

        input.addEventListener('input',()=>{
            config[key]=Number(input.value);
            value.textContent=input.value;
            apply();
        });

        row.append(label,input);
        $('controls').append(row);
    }

    $('palette').value=config.iconPalette;
    $('reactive').checked=config.iconReactive;
}

$('palette').onchange=e=>{
    config.iconPalette=e.target.value;
    apply();
};

$('reactive').onchange=e=>{
    config.iconReactive=e.target.checked;
    apply();
};

$('reset').onclick=()=>{
    config={...defaults};
    buildControls();
    apply();
};

function url(name){
    return new URL(
        '../icons/'+name+'.svg',
        import.meta.url
    ).href;
}

function label(name){
    return name.replace(/^crystal-/,'').replaceAll('-',' ');
}

function tile(name,showLabel=true){
    const button=document.createElement('button');
    button.type='button';
    button.className='tile';
    button.title=label(name);
    button.setAttribute("aria-label",label(name));
    button.dataset.name=name;

    const img=document.createElement('img');
    img.src=url(name);
    img.alt='';
    img.draggable=false;
    button.append(img);

    if(showLabel){
        const span=document.createElement('span');
        span.textContent=label(name);
        button.append(span);
    }

    return {button,img};
}

function selectIcon(name){
    selected=name;

    for(const button of $('library').children){
        button.classList.toggle(
            'selected',button.dataset.name===name
        );
    }

    const {button,img}=tile(name,false);
    $('preview').replaceChildren(button);
    $('styled').disabled=true;
    void enhanceIcon(button,img).then(()=>{if(button.isConnected) $('styled').disabled=!button.querySelector("svg");});

    $('selected-name').textContent=label(name);

    const download=$('download');
    download.href=url(name);
    download.download=name+'.svg';
    download.hidden=false;
}

async function start(){
    buildControls();
    apply();

    const response=await fetch('./catalog.json');
    if(!response.ok) throw Error('Catalog unavailable');

    const names=await response.json();

    for(const name of names){
        const {button,img}=tile(name);

        button.onclick=()=>selectIcon(name);

        $('library').append(button);
        void enhanceIcon(button,img);
    }

    $('count').textContent=names.length+' icons';

    $('search').oninput=e=>{
        const q=e.target.value.toLowerCase().trim();
        let visible=0;

        for(const button of $('library').children){
            button.hidden=!label(button.dataset.name).includes(q);
            if(!button.hidden) visible++;
        }

        $('count').textContent=visible+' / '+names.length;
    };

    selectIcon(names[0]);
}

start().catch(e=>{
    $('status').textContent=e.message;
});

// Export a standalone, unlit SVG with the current material baked in.
$('styled').onclick=()=>{
    const original=$('preview').querySelector('svg');
    if(!original) return;
    const svg=original.cloneNode(true);
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
    svg.setAttribute('width',config.iconSize);
    svg.setAttribute('height',config.iconSize);
    svg.removeAttribute('class');
    svg.removeAttribute('aria-hidden');
    svg.removeAttribute('focusable');
    svg.querySelector('.crystal-shine')?.remove();
    svg.querySelector('radialGradient')?.remove();
    const base=svg.querySelector('.crystal-material');
    base.removeAttribute('class');
    base.setAttribute('fill-opacity',config.iconOpacity/100);
    base.setAttribute('stroke-opacity',config.iconEdge/100);
    const stops=original.querySelectorAll('linearGradient stop');
    svg.querySelectorAll('linearGradient stop').forEach((stop,i)=>{
        stop.setAttribute('stop-color',getComputedStyle(stops[i]).stopColor);
        stop.removeAttribute('style');
    });
    const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'});
    const href=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=href; link.download=selected+'-'+config.iconPalette+'.svg';
    link.click(); setTimeout(()=>URL.revokeObjectURL(href),1000);
};
