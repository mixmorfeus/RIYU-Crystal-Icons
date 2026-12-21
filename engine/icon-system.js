const NS = 'http://www.w3.org/2000/svg';
const cache = new Map();
let serial = 0;

const palettes = {
    glauco: ['#d3e7e3','#82b8b4','#397e80'],
    gold: ['#f5e8c9','#c8ad73','#94733c'],
    indigo: ['#dedff5','#9397cb','#494d91'],
    silver: ['#f0f4f8','#aebdcc','#647587'],
    violet: ['#f0def5','#b895cf','#775092']
};

function node(tag, attrs = {}) {
    const el = document.createElementNS(NS, tag);
    for (const [k,v] of Object.entries(attrs))
        el.setAttribute(k,v);
    return el;
}

async function source(url) {
    if (!cache.has(url)) {
        const task = fetch(url).then(async r => {
            if (!r.ok) throw Error('SVG unavailable');
            const doc = new DOMParser().parseFromString(
                await r.text(), 'image/svg+xml'
            );
            if (doc.documentElement.localName !== 'svg')
                throw Error('Invalid SVG');
            return doc.documentElement;
        }).catch(e => {
            cache.delete(url);
            throw e;
        });
        cache.set(url,task);
    }
    return cache.get(url);
}

export function applyIconSettings(root,c) {
    const colors = palettes[c.iconPalette] || palettes.glauco;

    const vars = {
        '--riyu-icon-size': (c.iconSize ?? 64)+'px',
        '--riyu-icon-opacity': (c.iconOpacity ?? 85)/100,
        '--riyu-icon-edge': (c.iconEdge ?? 62)/100,
        '--riyu-icon-react': (c.iconReactive === false ? 0 :
            (c.iconReaction ?? 35)/100),
        '--riyu-icon-radius': c.iconRadius ?? 24,
        '--riyu-icon-gap': (c.iconGap ?? 16)+'px',
        '--riyu-icon-lift': (c.iconLift ?? 4)+'px',
        '--riyu-icon-light': colors[0],
        '--riyu-icon-soft': colors[1],
        '--riyu-icon-mid': colors[2]
    };

    for (const [key,value] of Object.entries(vars))
        root.style.setProperty(key,value);
}

export async function enhanceIcon(button,img) {
    try {
        const original = await source(img.src);
        if (!img.isConnected) return;

        const svg = node('svg',{
            viewBox: original.getAttribute('viewBox') || '0 0 64 64',
            class: 'riyu-crystal-icon',
            'aria-hidden': 'true',
            focusable: 'false'
        });

        const id = 'riyu-crystal-'+(++serial);
        const defs = node('defs');

        const material = node('linearGradient',{
            id:id+'-material',
            x1:'0',y1:'0',x2:'.8',y2:'1'
        });

        for (const [offset,color,opacity] of [
            [0,'light',.87],
            [.38,'soft',.69],
            [1,'mid',.82]
        ]) {
            const stop = node('stop',{
                offset,'stop-opacity':opacity
            });
            stop.style.stopColor =
                'var(--riyu-icon-'+color+')';
            material.append(stop);
        }

        const edge = node('linearGradient',{
            id:id+'-edge',
            x1:'0',y1:'0',x2:'1',y2:'1'
        });

        for (const [offset,color] of [
            [0,'#f3fffc'],
            [.48,'var(--riyu-icon-soft)'],
            [1,'var(--riyu-icon-mid)']
        ]) {
            const stop = node('stop',{offset});
            stop.style.stopColor = color;
            edge.append(stop);
        }

        const light = node('radialGradient',{
            id:id+'-light',
            gradientUnits:'userSpaceOnUse',
            cx:32,cy:32,r:24
        });

        for (const [offset,opacity] of [
            [0,.97],[.38,.63],[1,0]
        ]) {
            light.append(node('stop',{
                offset,
                'stop-color':'#effffb',
                'stop-opacity':opacity
            }));
        }

        defs.append(material,edge,light);
        svg.append(defs);

        const base = node('g',{class:'crystal-material'});
        const shine = node('g',{class:'crystal-shine'});

        const shapes = original.querySelectorAll(
            'path,rect,circle,ellipse,line,polyline,polygon'
        );

        for (const shape of shapes) {
            if (shape.closest('defs') ||
                shape.classList.contains('riyu-shine'))
                continue;

            const attrs = {};
            for (const k of [
                'd','x','y','x1','y1','x2','y2',
                'width','height','rx','ry','r',
                'cx','cy','points','fill-rule','transform'
            ]) {
                if (shape.hasAttribute(k))
                    attrs[k] = shape.getAttribute(k);
            }

            const outline =
                shape.closest('[fill="none"]') !== null ||
                ['line','polyline'].includes(shape.localName);

            const strokeWidth =
                shape.getAttribute('stroke-width') ||
                shape.closest('[stroke-width]')
                    ?.getAttribute('stroke-width') ||
                '1.25';

            const geometry = node(shape.localName,{
                ...attrs,
                fill:outline?'none':`url(#${id}-material)`,
                stroke:`url(#${id}-edge)`,
                'stroke-width':strokeWidth,
                'stroke-linecap':'round',
                'stroke-linejoin':'round'
            });

            const highlight = node(shape.localName,{
                ...attrs,
                fill:outline?'none':`url(#${id}-light)`,
                stroke:`url(#${id}-light)`,
                'stroke-width':strokeWidth,
                'stroke-linecap':'round',
                'stroke-linejoin':'round'
            });

            base.append(geometry);
            shine.append(highlight);
        }

        if (!base.childElementCount) return;

        svg.append(base,shine);
        img.replaceWith(svg);

        button.addEventListener('pointermove',e => {
            if (e.pointerType === 'touch' ||
                matchMedia('(prefers-reduced-motion: reduce)').matches)
                return;

            const matrix = svg.getScreenCTM();
            if (!matrix) return;

            const p = new DOMPoint(e.clientX,e.clientY)
                .matrixTransform(matrix.inverse());

            const radius = parseFloat(
                getComputedStyle(svg)
                    .getPropertyValue('--riyu-icon-radius')
            ) || 24;

            light.setAttribute('cx',p.x);
            light.setAttribute('cy',p.y);
            light.setAttribute('r',radius);
            svg.classList.add('is-lit');
        });

        const clear = () => svg.classList.remove('is-lit');

        button.addEventListener('pointerleave',clear);
        button.addEventListener('pointercancel',clear);
        button.addEventListener('blur',clear);

    } catch(e) {
        console.warn('RIYU Icon fallback:',e.message);
    }
}
