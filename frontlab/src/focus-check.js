export function hasFocusOutline(){
  const control=document.querySelector('input, a[href]');
  if(!control || control.tabIndex<0 || control.disabled)return false;
  const focus=/:focus(?:-visible)?(?![\w-])/g;
  const updated=[];
  control.setAttribute('data-lab-focus','');
  function substitute(rules){
    for(const rule of rules){
      const selector=rule.selectorText;
      if(selector?.includes(':focus')){
        const matching=selector.replace(focus,':is([data-lab-focus])');
        if(matching!==selector){
          updated.push([rule,selector]);
          rule.selectorText=matching;
        }
      }
      if(rule.cssRules)substitute(rule.cssRules);
    }
  }
  try{
    for(const sheet of document.styleSheets)substitute(sheet.cssRules);
    const {outlineStyle,outlineWidth}=getComputedStyle(control);
    return outlineStyle==='solid' && parseFloat(outlineWidth)>=2;
  }finally{
    for(const [rule,selector] of updated)rule.selectorText=selector;
    control.removeAttribute('data-lab-focus');
  }
}
