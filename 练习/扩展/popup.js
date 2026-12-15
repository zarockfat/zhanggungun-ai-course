const $=id=>document.getElementById(id)
let count=3
function display(){
  $('qty').textContent=count
  $('borrow').disabled=count===0
  $('borrow').textContent=count===0?'已借完':'借一本'
}
$('borrow').onclick=()=>{
  if(count<=0)return
  count-=1
  display()
  $('message').textContent='借出一本，还剩 '+count+' 本。'
}
$('reset').onclick=()=>{count=3;display();$('message').textContent='已重置为三本。'}