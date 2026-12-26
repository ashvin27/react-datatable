import{j as r}from"./jsx-runtime-CFY_2KVU.js";import{fn as g}from"./dist-DH-M5T-F.js";import{r as o}from"./index-Dq4ZvVuH.js";import{r as N,R as M}from"./ReactDatatable-hz6w009u.js";import"./_commonjsHelpers-CqkleIqs.js";const Ie=[{key:"name",header:"Name",className:"name",align:"left",sortable:!0},{key:"address",header:"Address",className:"address",align:"left",sortable:!0},{key:"postcode",header:"Postcode",className:"postcode",sortable:!0},{key:"rating",header:"Rating",className:"rating",align:"left",sortable:!0},{key:"type_of_food",header:"Type of Food",className:"type_of_food",align:"left",sortable:!0}],He={title:"ReactDatatable",component:M,tags:["autodocs"],parameters:{layout:"padded"},args:{columns:Ie,records:N,config:{lengthMenu:[10,20,50]},onChange:g(),onPageChange:g(),onRowClick:g()},argTypes:{columns:{description:"Column definitions: `key` (dotted paths allowed), `header`, `sortable`, `align`, `width`, `hidden`, `searchable`, `exportable`, `cell`, `sortValue`, `searchValue`, `exportValue`.",control:!1},records:{description:"Rows to display. With `serverSide` these are rendered as-is (one page).",control:"object"},config:{description:"Table configuration. Nested `export`, `language` (and its `pagination`, `export`, `aria`) are deep-merged with the defaults.",control:"object"},serverSide:{description:"Server-side mode: the table does not filter/sort/paginate locally; use `onChange` to fetch data and `totalRecords` for pagination.",control:"boolean"},totalRecords:{description:"Total number of records on the server (used only with `serverSide`).",control:"number"},loading:{description:"Shows the loading row (`config.language.loading`).",control:"boolean"},extraButtons:{description:"Extra toolbar buttons.",control:!1},toolbarActions:{description:"Free-form content at the end of the toolbar.",control:!1},id:{description:"DOM id of the `<table>` (default: a unique `useId()`).",control:"text"},className:{description:"Class applied to the root container.",control:"text"},onChange:{description:"Called with the new `{ search, page, pageSize, sort }` and `{ reason }` after any change.",table:{category:"Events"}},onPageChange:{description:"Called with `{ previousPage, page }` when the page changes.",table:{category:"Events"}},onRowClick:{description:"Called with `(event, record, rowIndex)` when a row is clicked or activated with Enter/Space.",table:{category:"Events"}},sortFn:{description:"Custom client-side sort: `(column, records, order) => sortedRecords`.",control:!1,table:{category:"Events"}}}},m={args:{config:{lengthMenu:[10,20,50],export:{excel:!0,print:!0,csv:!0,filename:"restaurants"}}}},h={args:{defaultPageSize:5,config:{lengthMenu:[5,10,25],pagination:"advanced"}}},P={padding:"2px 8px",border:"1px solid currentColor",borderRadius:6,background:"transparent",color:"#2563eb",cursor:"pointer"},De=[...Ie.filter(e=>e.key!=="rating"&&e.key!=="type_of_food"),{key:"rating",header:"Rating",sortable:!0,align:"left",cell:e=>r.jsxs("span",{children:[r.jsx("i",{className:"fa fa-star",style:{color:"#f59e0b"},"aria-hidden":"true"})," ",e.rating," ","· ",e.type_of_food]}),exportValue:e=>`${e.rating} (${e.type_of_food})`},{key:"action",header:"Action",width:100,align:"left",sortable:!1,cell:e=>r.jsxs(r.Fragment,{children:[r.jsx("button",{type:"button",style:{...P,marginRight:5},title:`Edit ${e.name}`,onClick:n=>{n.stopPropagation(),window.alert(`Edit ${e.name}`)},children:r.jsx("i",{className:"fa fa-edit","aria-hidden":"true"})}),r.jsx("button",{type:"button",style:{...P,color:"#dc2626"},title:`Delete ${e.name}`,onClick:n=>{n.stopPropagation(),window.alert(`Delete ${e.name}`)},children:r.jsx("i",{className:"fa fa-trash","aria-hidden":"true"})})]}),exportable:!1}],f={args:{columns:De,config:{export:{excel:!0,csv:!0,print:!0,filename:"restaurants"}}}},Ve=400;function Fe(e){const n=e.search.trim().toLowerCase();let a=n?N.filter(c=>Object.values(c).some(l=>String(l).toLowerCase().includes(n))):[...N];const{sort:s}=e;if(s){const c=s.order==="desc"?-1:1;a=[...a].sort((l,p)=>{const t=l[s.column],d=p[s.column];return typeof t=="number"&&typeof d=="number"?(t-d)*c:String(t).localeCompare(String(d))*c})}const i=(e.page-1)*e.pageSize;return{records:a.slice(i,i+e.pageSize),total:a.length}}function Ue({columns:e,config:n,onChange:a,...s}){const[i,c]=o.useState([]),[l,p]=o.useState(0),[t,d]=o.useState(!0),u=o.useRef(),E=o.useCallback(_=>{clearTimeout(u.current),u.current=setTimeout(()=>{const j=Fe(_);c(j.records),p(j.total),d(!1)},Ve)},[]);return o.useEffect(()=>(E({search:"",page:1,pageSize:10,sort:!1}),()=>clearTimeout(u.current)),[E]),r.jsx(M,{...s,columns:e,config:n,records:i,serverSide:!0,totalRecords:l,loading:t,onChange:(_,j)=>{a==null||a(_,j),d(!0),E(_)}})}const b={args:{config:{lengthMenu:[5,10,20]}},render:e=>r.jsx(Ue,{columns:e.columns,config:e.config,onChange:e.onChange,onPageChange:e.onPageChange,onRowClick:e.onRowClick})},x={args:{loading:!0}},y={args:{records:[]}},C={args:{config:{language:{lengthMenu:"Mostrar _MENU_ registros por página",searchPlaceholder:"Buscar registros...",info:({start:e,end:n,total:a})=>`Mostrando ${e} a ${n} de ${a} registros`,all:"Todos",noData:"No se encontraron registros",pagination:{previous:"Anterior",next:"Siguiente"},aria:{search:"Buscar",pageSize:"Registros por página",pageInput:"Página _PAGE_"}}}}},S={args:{config:{export:{csv:!0}},extraButtons:[{title:"Refresh data",children:[r.jsxs("span",{children:[r.jsx("i",{className:"fa fa-refresh","aria-hidden":"true"})," Refresh"]},"refresh")],onClick:g()},{title:"Add record",children:r.jsxs("span",{children:[r.jsx("i",{className:"fa fa-plus","aria-hidden":"true"})," Add"]}),onClick:g()}]}},w={args:{config:{showSearch:!1,lengthMenu:!1,showInfo:!1}}},v={args:{config:{export:{csv:!0}},toolbarActions:r.jsx("button",{type:"button",style:P,onClick:g(),children:"+ New restaurant"})}};function Oe(e){const n=o.useRef(null),[a,s]=o.useState(1),[i,c]=o.useState({column:"rating",order:"desc"}),[l,p]=o.useState("");return r.jsxs(r.Fragment,{children:[r.jsxs("p",{style:{display:"flex",gap:8,alignItems:"center"},children:[r.jsxs("code",{children:["page=",a," sort=",i?`${i.column} ${i.order}`:"none",' search="',l,'"']}),r.jsx("button",{type:"button",onClick:()=>s(1),children:"Page 1"}),r.jsx("button",{type:"button",onClick:()=>{var t;return(t=n.current)==null?void 0:t.reset()},children:"Reset (ref)"}),r.jsx("button",{type:"button",onClick:()=>{var t;return(t=n.current)==null?void 0:t.exportCsv()},children:"Export CSV (ref)"})]}),r.jsx(M,{ref:n,columns:e.columns,records:N,page:a,sort:i,search:l,defaultSort:{column:"rating",order:"desc"},onChange:(t,d)=>{var u;(u=e.onChange)==null||u.call(e,t,d),s(t.page),c(t.sort),p(t.search)}})]})}const k={render:e=>r.jsx(Oe,{columns:e.columns,onChange:e.onChange})},R={args:{config:{page_size:5,length_menu:[5,10],show_filter:!0,button:{csv:!0},language:{filter:"Search (1.x key)..."}}}};var T,A,B,$,L;m.parameters={...m.parameters,docs:{...(T=m.parameters)==null?void 0:T.docs,source:{originalSource:`{
  args: {
    config: {
      lengthMenu: [10, 20, 50],
      export: {
        excel: true,
        print: true,
        csv: true,
        filename: 'restaurants'
      }
    }
  }
}`,...(B=(A=m.parameters)==null?void 0:A.docs)==null?void 0:B.source},description:{story:"Client-side table with sortable columns and the built-in export buttons.",...(L=($=m.parameters)==null?void 0:$.docs)==null?void 0:L.description}}};var z,I,D,V,F;h.parameters={...h.parameters,docs:{...(z=h.parameters)==null?void 0:z.docs,source:{originalSource:`{
  args: {
    defaultPageSize: 5,
    config: {
      lengthMenu: [5, 10, 25],
      pagination: 'advanced'
    }
  }
}`,...(D=(I=h.parameters)==null?void 0:I.docs)==null?void 0:D.source},description:{story:"Numbered pagination (`pagination: 'advanced'`) with five rows per page.",...(F=(V=h.parameters)==null?void 0:V.docs)==null?void 0:F.description}}};var U,O,G,J,W;f.parameters={...f.parameters,docs:{...(U=f.parameters)==null?void 0:U.docs,source:{originalSource:`{
  args: {
    columns: customColumns,
    config: {
      export: {
        excel: true,
        csv: true,
        print: true,
        filename: 'restaurants'
      }
    }
  }
}`,...(G=(O=f.parameters)==null?void 0:O.docs)==null?void 0:G.source},description:{story:"Custom `cell` renderers: a computed Rating column (with a plain `exportValue` for\nCSV/Excel/print) and an Action column with edit/delete buttons.",...(W=(J=f.parameters)==null?void 0:J.docs)==null?void 0:W.description}}};var X,Y,H,K,Q;b.parameters={...b.parameters,docs:{...(X=b.parameters)==null?void 0:X.docs,source:{originalSource:`{
  args: {
    config: {
      lengthMenu: [5, 10, 20]
    }
  },
  render: args => <ServerSideTable columns={args.columns} config={args.config} onChange={args.onChange} onPageChange={args.onPageChange} onRowClick={args.onRowClick} />
}`,...(H=(Y=b.parameters)==null?void 0:Y.docs)==null?void 0:H.source},description:{story:"Server-side mode (`serverSide`): the wrapper fetches each page from a simulated server\n(~400ms latency) in `onChange`, and passes `totalRecords` and `loading`. Typing in the search\nis debounced (300ms by default in server-side mode), so one request is sent per pause.",...(Q=(K=b.parameters)==null?void 0:K.docs)==null?void 0:Q.description}}};var Z,q,ee,re,te;x.parameters={...x.parameters,docs:{...(Z=x.parameters)==null?void 0:Z.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...(ee=(q=x.parameters)==null?void 0:q.docs)==null?void 0:ee.source},description:{story:"The loading row shown while data is being fetched.",...(te=(re=x.parameters)==null?void 0:re.docs)==null?void 0:te.description}}};var ne,ae,oe,se,ie;y.parameters={...y.parameters,docs:{...(ne=y.parameters)==null?void 0:ne.docs,source:{originalSource:`{
  args: {
    records: []
  }
}`,...(oe=(ae=y.parameters)==null?void 0:ae.docs)==null?void 0:oe.source},description:{story:"No records: shows `language.noData`.",...(ie=(se=y.parameters)==null?void 0:se.docs)==null?void 0:ie.description}}};var ce,le,de,ue,ge;C.parameters={...C.parameters,docs:{...(ce=C.parameters)==null?void 0:ce.docs,source:{originalSource:`{
  args: {
    config: {
      language: {
        lengthMenu: 'Mostrar _MENU_ registros por página',
        searchPlaceholder: 'Buscar registros...',
        info: ({
          start,
          end,
          total
        }) => \`Mostrando \${start} a \${end} de \${total} registros\`,
        all: 'Todos',
        noData: 'No se encontraron registros',
        pagination: {
          previous: 'Anterior',
          next: 'Siguiente'
        },
        aria: {
          search: 'Buscar',
          pageSize: 'Registros por página',
          pageInput: 'Página _PAGE_'
        }
      }
    }
  }
}`,...(de=(le=C.parameters)==null?void 0:le.docs)==null?void 0:de.source},description:{story:"Partial `language` override. Only the keys provided are replaced; the rest (and any\nmissing `pagination` labels) fall back to the defaults via deep merge.",...(ge=(ue=C.parameters)==null?void 0:ue.docs)==null?void 0:ge.description}}};var pe,me,he,fe,be;S.parameters={...S.parameters,docs:{...(pe=S.parameters)==null?void 0:pe.docs,source:{originalSource:`{
  args: {
    config: {
      export: {
        csv: true
      }
    },
    extraButtons: [{
      title: 'Refresh data',
      children: [<span key="refresh">
            <i className="fa fa-refresh" aria-hidden="true" /> Refresh
          </span>],
      onClick: fn()
    }, {
      title: 'Add record',
      children: <span>
            <i className="fa fa-plus" aria-hidden="true" /> Add
          </span>,
      onClick: fn()
    }]
  }
}`,...(he=(me=S.parameters)==null?void 0:me.docs)==null?void 0:he.source},description:{story:"Custom toolbar buttons via `extraButtons` (shown whenever the array is non-empty).",...(be=(fe=S.parameters)==null?void 0:fe.docs)==null?void 0:be.description}}};var xe,ye,Ce,Se,we;w.parameters={...w.parameters,docs:{...(xe=w.parameters)==null?void 0:xe.docs,source:{originalSource:`{
  args: {
    config: {
      showSearch: false,
      lengthMenu: false,
      showInfo: false
    }
  }
}`,...(Ce=(ye=w.parameters)==null?void 0:ye.docs)==null?void 0:Ce.source},description:{story:"Table only: filter, length menu and info text hidden.",...(we=(Se=w.parameters)==null?void 0:Se.docs)==null?void 0:we.description}}};var ve,ke,Re,_e,je;v.parameters={...v.parameters,docs:{...(ve=v.parameters)==null?void 0:ve.docs,source:{originalSource:`{
  args: {
    config: {
      export: {
        csv: true
      }
    },
    toolbarActions: <button type="button" style={actionButton} onClick={fn()}>
        + New restaurant
      </button>
  }
}`,...(Re=(ke=v.parameters)==null?void 0:ke.docs)==null?void 0:Re.source},description:{story:"Toolbar content via `toolbarActions` (any JSX).",...(je=(_e=v.parameters)==null?void 0:_e.docs)==null?void 0:je.description}}};var Ne,Ee,Pe,Me,Te;k.parameters={...k.parameters,docs:{...(Ne=k.parameters)==null?void 0:Ne.docs,source:{originalSource:`{
  render: args => <ControlledTable columns={args.columns} onChange={args.onChange} />
}`,...(Pe=(Ee=k.parameters)==null?void 0:Ee.docs)==null?void 0:Pe.source},description:{story:"Controlled `page`, `sort` and `search` held in parent state (as you would for URL sync), plus\nthe `ref` handle (`reset()`, `exportCsv()`).",...(Te=(Me=k.parameters)==null?void 0:Me.docs)==null?void 0:Te.description}}};var Ae,Be,$e,Le,ze;R.parameters={...R.parameters,docs:{...(Ae=R.parameters)==null?void 0:Ae.docs,source:{originalSource:`{
  args: {
    config: {
      page_size: 5,
      length_menu: [5, 10],
      show_filter: true,
      button: {
        csv: true
      },
      language: {
        filter: 'Search (1.x key)...'
      }
    }
  }
}`,...($e=(Be=R.parameters)==null?void 0:Be.docs)==null?void 0:$e.source},description:{story:"1.x snake_case props and config keep working (with one deprecation warning each in dev).",...(ze=(Le=R.parameters)==null?void 0:Le.docs)==null?void 0:ze.description}}};const Ke=["Basic","AdvancedPagination","CustomCells","ServerSide","Loading","Empty","CustomLanguage","ExtraButtons","MinimalUI","ToolbarActions","Controlled","Legacy1xConfig"];export{h as AdvancedPagination,m as Basic,k as Controlled,f as CustomCells,C as CustomLanguage,y as Empty,S as ExtraButtons,R as Legacy1xConfig,x as Loading,w as MinimalUI,b as ServerSide,v as ToolbarActions,Ke as __namedExportsOrder,He as default};
