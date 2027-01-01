'use strict'
const {guns}=require('./arena.cjs')
const {requireThat,syncStyles}=require('./accounts.cjs')
const cases=[
 {name:'Орбита',items:[2,1,0,0,0],details:'2 аптечки и 1 бронепластина'},
 {name:'Реактор',items:[0,0,2,2,0],details:'2 ускорителя и 2 гранаты'},
 {name:'Полярная ночь',items:[0,1,0,0,2],details:'1 бронепластина и 2 щита «Эгида»'}
]
const products=[]
const grades=['Закалённое в боях','Поношенное','После полевых испытаний','Немного поношенное','Прямо с завода']
const costs={
 'finish-1':[10,19,29,39,59],
 'finish-2':[19,35,59,85,119],
 'finish-3':[29,59,99,149,209],
 'finish-4':[59,99,169,249,359],
 'finish-5':[109,179,269,399,559],
 'agent-1':[19,39,69,99,149],
 'agent-2':[49,79,119,189,259],
 'agent-3':[79,139,219,299,449]
}
const gunPrice=[69,89,79,149,99,139,39,59,129,119,29,89,19,159,149,199,179,169]
function add(kind,index,name,details){
 const base=kind+'-'+index
 if(costs[base]){
  grades.forEach((grade,quality)=>products.push({id:base+'-q'+quality,base,kind,index,name,details,quality,grade,rub:costs[base][quality]}))
 }else products.push({id:base,base,kind,index,name,details,rub:kind==='case'?[39,59,79][index]:gunPrice[index]})
}
;['Пионер','Хищник','Призма','Фантом'].forEach((name,i)=>{if(i)add('agent',i,name,'Облик бойца')})
;['Заводской','Глетчер','Разлом','Северное сияние','Сверхновая','Затмение'].forEach((name,i)=>{if(i)add('finish',i,name,'Окраска для всех моделей оружия')})
guns.forEach((g,i)=>add('gun',i,g.name,g.type+' · постоянный доступ вне гонки вооружений'))
cases.forEach((c,i)=>add('case',i,c.name,c.details))
function listProducts(prices={}){
 return products.map(p=>{
  const price=prices[p.id]??p.rub
  return {...p,rub:Number.isSafeInteger(price)&&price>0&&price<=1000000?price:null}
 })
}
function eligible(player,item){
 const p=syncStyles(player),inv=p.inventory
 const {kind,index}=item
 if(kind==='case')requireThat(inv.cases[index]<999,'Склад кейсов заполнен')
 else requireThat(kind==='gun'?!inv.guns.includes(index):!inv.variants.includes(item.id),'Этот предмет уже есть у игрока')
}
function deliverProduct(doc,sku){
 const item=products.find(p=>p.id===sku)
 requireThat(item,'Неизвестный товар')
 const p={...doc,developer:doc.role==='developer'}
 eligible(p,item)
 if(item.kind==='case')p.inventory.cases[item.index]++
 else if(item.kind==='gun')p.inventory.guns.push(item.index)
 else p.purchasedStyles={...p.purchasedStyles,[sku]:true}
 syncStyles(p)
 return {inventory:p.inventory,purchasedStyles:p.purchasedStyles||{},skin:p.skin,finishes:p.finishes,agentQuality:p.agentQuality,finishQuality:p.finishQuality}
}
function openCase(player,i){
 const box=cases[i]
 requireThat(Number.isInteger(i)&&box&&player.inventory.cases[i]>0,'Нет такого кейса')
 const next=player.inventory.items.map((n,j)=>n+box.items[j])
 requireThat(next.every(n=>n<=999),'Освободи место на складе')
 player.inventory.cases[i]--
 player.inventory.items=next
}
module.exports={openCase,listProducts,eligible,deliverProduct,cases}
