import{j as e}from"./jsx-runtime-CFY_2KVU.js";import{fn as u}from"./dist-DH-M5T-F.js";import{r as be,R as xe}from"./ReactDatatable-hz6w009u.js";import"./index-Dq4ZvVuH.js";import"./_commonjsHelpers-CqkleIqs.js";const ye=[{key:"name",header:"Name",sortable:!0},{key:"address",header:"Address",sortable:!0},{key:"postcode",header:"Postcode",sortable:!0},{key:"rating",header:"Rating",sortable:!0,align:"right"},{key:"type_of_food",header:"Type of Food",sortable:!0}],t={lengthMenu:[8,16,32],export:{excel:!0,csv:!0,print:!0}},Ne={title:"ReactDatatable/Theming",component:xe,parameters:{layout:"padded"},args:{columns:ye,records:be,config:t,defaultPageSize:8,onChange:u(),onRowClick:u()}},a={},s={args:{config:{...t,theme:"dark"}},decorators:[r=>e.jsx("div",{style:{background:"#0b1220",padding:24,borderRadius:12},children:e.jsx(r,{})})]},o={args:{config:{...t,theme:"auto"}}},n={args:{defaultPageSize:16,config:{...t,density:"compact",striped:!1}}},i={args:{config:{...t,density:"comfortable",bordered:!1}}},d={args:{defaultPageSize:50,config:{lengthMenu:[25,50],stickyHeader:!0},styles:{root:{"--asrt-sticky-max-height":"360px"}}}},c={args:{styles:{root:{"--asrt-accent":"#7c3aed","--asrt-focus-ring":"rgba(124, 58, 237, 0.3)","--asrt-header-bg":"#f5f3ff","--asrt-header-color":"#4c1d95","--asrt-hover-bg":"#faf5ff","--asrt-radius":"14px","--asrt-font-family":"Georgia, serif"}}}},p={args:{config:{...t,pagination:"advanced"}},decorators:[r=>e.jsx("div",{style:{"--asrt-table-header-bg":"#0f172a","--asrt-table-header-color":"#f8fafc","--asrt-table-sort-color":"#facc15","--asrt-pagination-active-bg":"#16a34a","--asrt-pagination-item-radius":"999px","--asrt-export-button-bg":"#eff6ff","--asrt-export-button-color":"#1d4ed8","--asrt-filter-radius":"999px"},children:e.jsx(r,{})})]},ve=`
.demo-root { font-family: system-ui, sans-serif; }
.demo-toolbar { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 12px; }
.demo-toolbar > div { display: flex; gap: 8px; align-items: center; }
.demo-input { border: 2px solid #0f766e; border-radius: 999px; padding: 6px 14px; }
.demo-button { background: #0f766e; color: #fff; border: 0; border-radius: 999px; padding: 6px 12px; cursor: pointer; }
.demo-table { width: 100%; border-collapse: collapse; }
.demo-th { text-align: left; padding: 10px; background: #ccfbf1; color: #134e4a; cursor: default; }
.demo-th.asrt-table__header-cell--sortable { cursor: pointer; }
.demo-td { padding: 10px; border-bottom: 1px solid #99f6e4; }
.demo-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
.demo-pagination { display: flex; gap: 6px; list-style: none; margin: 0; padding: 0; }
.demo-page-link { display: inline-block; padding: 4px 10px; border-radius: 6px; color: #0f766e; text-decoration: none; }
.asrt-pagination__item--active > .demo-page-link { background: #0f766e; color: #fff; }
.asrt-pagination__item--disabled > .demo-page-link { opacity: 0.4; }
.asrt-table__sort-icon { margin-left: 6px; }
`,l={args:{unstyled:!0,config:{...t,pagination:"advanced",export:{csv:!0}},classNames:{root:"demo-root",table:"demo-table",toolbar:"demo-toolbar",filterInput:"demo-input",button:"demo-button",th:"demo-th",td:"demo-td",footer:"demo-footer",pagination:"demo-pagination",pageLink:"demo-page-link"}},decorators:[r=>e.jsxs(e.Fragment,{children:[e.jsx("style",{children:ve}),e.jsx(r,{})]})]},m={args:{columns:ye.map(r=>r.key==="rating"?{...r,style:f=>({color:f.rating>=5?"#15803d":f.rating<4?"#b91c1c":void 0,fontWeight:600})}:r),rowStyle:r=>r.rating<4?{"--asrt-surface":"#fef2f2","--asrt-stripe-bg":"#fde8e8"}:void 0,rowClassName:r=>r.rating<4?"low-rating":void 0}},g={args:{config:{...t,export:{excel:!0,csv:!0},language:{export:{excel:"Download .xls",csv:"Download .csv"}}},icons:{excel:e.jsx("span",{children:"XLS"}),csv:e.jsx("span",{children:"CSV"}),sortAsc:e.jsx("span",{children:"↑"}),sortDesc:e.jsx("span",{children:"↓"}),sortNone:e.jsx("span",{children:"↕"}),first:e.jsx("span",{children:"«"}),previous:e.jsx("span",{children:"‹"}),next:e.jsx("span",{children:"›"}),last:e.jsx("span",{children:"»"})},renderEmpty:()=>e.jsxs("div",{style:{padding:"1rem 0"},children:[e.jsx("div",{style:{fontSize:"2rem"},"aria-hidden":"true",children:"🍽️"}),e.jsx("strong",{children:"No restaurants match your search."})]}),renderLoading:()=>e.jsx("em",{children:"Fetching restaurants…"})}};var h,y,b,x,v;a.parameters={...a.parameters,docs:{...(h=a.parameters)==null?void 0:h.docs,source:{originalSource:"{}",...(b=(y=a.parameters)==null?void 0:y.docs)==null?void 0:b.source},description:{story:"The default theme: striped, bordered, hover.",...(v=(x=a.parameters)==null?void 0:x.docs)==null?void 0:v.description}}};var k,S,C,w,j;s.parameters={...s.parameters,docs:{...(k=s.parameters)==null?void 0:k.docs,source:{originalSource:`{
  args: {
    config: {
      ...baseConfig,
      theme: 'dark'
    }
  },
  decorators: [Story => <div style={{
    background: '#0b1220',
    padding: 24,
    borderRadius: 12
  }}>
        <Story />
      </div>]
}`,...(C=(S=s.parameters)==null?void 0:S.docs)==null?void 0:C.source},description:{story:"`config.theme: 'dark'`.",...(j=(w=s.parameters)==null?void 0:w.docs)==null?void 0:j.description}}};var N,R,D,_,P;o.parameters={...o.parameters,docs:{...(N=o.parameters)==null?void 0:N.docs,source:{originalSource:`{
  args: {
    config: {
      ...baseConfig,
      theme: 'auto'
    }
  }
}`,...(D=(R=o.parameters)==null?void 0:R.docs)==null?void 0:D.source},description:{story:"`config.theme: 'auto'` follows the OS color scheme (`prefers-color-scheme`).",...(P=(_=o.parameters)==null?void 0:_.docs)==null?void 0:P.description}}};var T,z,A,E,H;n.parameters={...n.parameters,docs:{...(T=n.parameters)==null?void 0:T.docs,source:{originalSource:`{
  args: {
    defaultPageSize: 16,
    config: {
      ...baseConfig,
      density: 'compact',
      striped: false
    }
  }
}`,...(A=(z=n.parameters)==null?void 0:z.docs)==null?void 0:A.source},description:{story:"`config.density: 'compact'`, without stripes.",...(H=(E=n.parameters)==null?void 0:E.docs)==null?void 0:H.description}}};var L,M,F,I,W;i.parameters={...i.parameters,docs:{...(L=i.parameters)==null?void 0:L.docs,source:{originalSource:`{
  args: {
    config: {
      ...baseConfig,
      density: 'comfortable',
      bordered: false
    }
  }
}`,...(F=(M=i.parameters)==null?void 0:M.docs)==null?void 0:F.source},description:{story:"`config.density: 'comfortable'`, no vertical borders.",...(W=(I=i.parameters)==null?void 0:I.docs)==null?void 0:W.description}}};var G,B,O,U,V;d.parameters={...d.parameters,docs:{...(G=d.parameters)==null?void 0:G.docs,source:{originalSource:`{
  args: {
    defaultPageSize: 50,
    config: {
      lengthMenu: [25, 50],
      stickyHeader: true
    },
    styles: {
      root: {
        ['--asrt-sticky-max-height' as string]: '360px'
      }
    }
  }
}`,...(O=(B=d.parameters)==null?void 0:B.docs)==null?void 0:O.source},description:{story:"`config.stickyHeader`: the header stays visible while the table scrolls (height from `--asrt-sticky-max-height`).",...(V=(U=d.parameters)==null?void 0:U.docs)==null?void 0:V.description}}};var X,q,J,K,Q;c.parameters={...c.parameters,docs:{...(X=c.parameters)==null?void 0:X.docs,source:{originalSource:`{
  args: {
    styles: {
      root: {
        '--asrt-accent': '#7c3aed',
        '--asrt-focus-ring': 'rgba(124, 58, 237, 0.3)',
        '--asrt-header-bg': '#f5f3ff',
        '--asrt-header-color': '#4c1d95',
        '--asrt-hover-bg': '#faf5ff',
        '--asrt-radius': '14px',
        '--asrt-font-family': 'Georgia, serif'
      } as CSSProperties
    }
  }
}`,...(J=(q=c.parameters)==null?void 0:q.docs)==null?void 0:J.source},description:{story:"Global tokens: override `--asrt-*` custom properties on the root (`.asrt`), here via `styles.root`.",...(Q=(K=c.parameters)==null?void 0:K.docs)==null?void 0:Q.description}}};var Y,Z,$,ee,re;p.parameters={...p.parameters,docs:{...(Y=p.parameters)==null?void 0:Y.docs,source:{originalSource:`{
  args: {
    config: {
      ...baseConfig,
      pagination: 'advanced'
    }
  },
  decorators: [Story => <div style={{
    '--asrt-table-header-bg': '#0f172a',
    '--asrt-table-header-color': '#f8fafc',
    '--asrt-table-sort-color': '#facc15',
    '--asrt-pagination-active-bg': '#16a34a',
    '--asrt-pagination-item-radius': '999px',
    '--asrt-export-button-bg': '#eff6ff',
    '--asrt-export-button-color': '#1d4ed8',
    '--asrt-filter-radius': '999px'
  } as CSSProperties}>
        <Story />
      </div>]
}`,...($=(Z=p.parameters)==null?void 0:Z.docs)==null?void 0:$.source},description:{story:"Per-component tokens (`--asrt-<block>-*`) theme one part without touching the rest.\nThey have no default declaration, so they also work when set on an ancestor, as here.",...(re=(ee=p.parameters)==null?void 0:ee.docs)==null?void 0:re.description}}};var te,ae,se,oe,ne;l.parameters={...l.parameters,docs:{...(te=l.parameters)==null?void 0:te.docs,source:{originalSource:`{
  args: {
    unstyled: true,
    config: {
      ...baseConfig,
      pagination: 'advanced',
      export: {
        csv: true
      }
    },
    classNames: {
      root: 'demo-root',
      table: 'demo-table',
      toolbar: 'demo-toolbar',
      filterInput: 'demo-input',
      button: 'demo-button',
      th: 'demo-th',
      td: 'demo-td',
      footer: 'demo-footer',
      pagination: 'demo-pagination',
      pageLink: 'demo-page-link'
    }
  },
  decorators: [Story => <>
        <style>{utilityCss}</style>
        <Story />
      </>]
}`,...(se=(ae=l.parameters)==null?void 0:ae.docs)==null?void 0:se.source},description:{story:"`unstyled` renders the BEM classes with no theme applied: the root gets `asrt-unstyled`\ninstead of `asrt`, and every theme rule is scoped to `.asrt`. Target the BEM classes, or\nadd your own per part with `classNames`; Tailwind utilities work the same way.\nHere they come from the inline stylesheet below.",...(ne=(oe=l.parameters)==null?void 0:oe.docs)==null?void 0:ne.description}}};var ie,de,ce,pe,le;m.parameters={...m.parameters,docs:{...(ie=m.parameters)==null?void 0:ie.docs,source:{originalSource:`{
  args: {
    columns: columns.map(column => column.key === 'rating' ? {
      ...column,
      style: (record: Restaurant) => ({
        color: record.rating >= 5 ? '#15803d' : record.rating < 4 ? '#b91c1c' : undefined,
        fontWeight: 600
      })
    } : column),
    rowStyle: (record: Restaurant) => record.rating < 4 ? {
      '--asrt-surface': '#fef2f2',
      '--asrt-stripe-bg': '#fde8e8'
    } as CSSProperties : undefined,
    rowClassName: (record: Restaurant) => record.rating < 4 ? 'low-rating' : undefined
  }
}`,...(ce=(de=m.parameters)==null?void 0:de.docs)==null?void 0:ce.source},description:{story:"`rowStyle` tints rows rated below 4 (via the `--asrt-surface` token), and per-column `className` / `style` functions.",...(le=(pe=m.parameters)==null?void 0:pe.docs)==null?void 0:le.description}}};var me,ge,fe,ue,he;g.parameters={...g.parameters,docs:{...(me=g.parameters)==null?void 0:me.docs,source:{originalSource:`{
  args: {
    config: {
      ...baseConfig,
      export: {
        excel: true,
        csv: true
      },
      language: {
        export: {
          excel: 'Download .xls',
          csv: 'Download .csv'
        }
      }
    },
    icons: {
      excel: <span>XLS</span>,
      csv: <span>CSV</span>,
      sortAsc: <span>↑</span>,
      sortDesc: <span>↓</span>,
      sortNone: <span>↕</span>,
      first: <span>«</span>,
      previous: <span>‹</span>,
      next: <span>›</span>,
      last: <span>»</span>
    },
    renderEmpty: () => <div style={{
      padding: '1rem 0'
    }}>
        <div style={{
        fontSize: '2rem'
      }} aria-hidden="true">
          🍽️
        </div>
        <strong>No restaurants match your search.</strong>
      </div>,
    renderLoading: () => <em>Fetching restaurants…</em>
  }
}`,...(fe=(ge=g.parameters)==null?void 0:ge.docs)==null?void 0:fe.source},description:{story:"Custom `icons` plus `renderEmpty` (try filtering for something that does not exist).",...(he=(ue=g.parameters)==null?void 0:ue.docs)==null?void 0:he.description}}};const Re=["Default","Dark","Auto","Compact","Comfortable","StickyHeader","CustomTokens","ComponentTokens","UnstyledWithClassNames","ConditionalStyling","CustomIconsAndRenderers"];export{o as Auto,i as Comfortable,n as Compact,p as ComponentTokens,m as ConditionalStyling,g as CustomIconsAndRenderers,c as CustomTokens,s as Dark,a as Default,d as StickyHeader,l as UnstyledWithClassNames,Re as __namedExportsOrder,Ne as default};
