Page({
  data:{qty:3},
  borrow(){if(this.data.qty>0)this.setData({qty:this.data.qty-1})}
})