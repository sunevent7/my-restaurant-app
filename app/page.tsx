'use client'
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { useRouter } from 'next/navigation'

export default function LantaParadiseSystem() {
  const [activePage, setActivePage] = useState<'pos' | 'dashboard' | 'kitchen' | 'billing'>('pos')
  const [cart, setCart] = useState<{id: number, name: string, price: number, quantity: number}[]>([])
  const [tableNo, setTableNo] = useState('01')
  const [selectedCat, setSelectedCat] = useState('ทั้งหมด')
  const [activecategories, setActivecategories] = useState('ทั้งหมด')
  const [kitchenOrders, setKitchenOrders] = useState<any[]>([])

  const menuItems = [
    { id: 1, name: 'ผัดไทยกุ้งสด', price: 120, categories: 'อาหารจานเดียว' },
    { id: 2, name: 'ต้มยำกุ้ง', price: 250, categories: 'ต้ม/แกง' },
    { id: 3, name: 'ข้าวผัดปู', price: 150, categories: 'อาหารจานเดียว' },
    { id: 4, name: 'น้ำแตงโมปั่น', price: 60, categories: 'เครื่องดื่ม' }
  ]

  const categories = ['ทั้งหมด', 'อาหารจานเดียว', 'ต้ม/แกง', 'เครื่องดื่ม', 'ทานเล่น']
  const tables = ['01', '02', '03', '04', '05', '10', '20']

  const filteredMenu = selectedCat === 'ทั้งหมด' 
    ? menuItems 
    : menuItems.filter(m => m.categories === selectedCat)

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('order')
      .select('*')
      .order('id', { ascending: false });

    if (!error) {
      setKitchenOrders(data || []);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('กรุณาเลือกอาหารก่อนครับ')
    const totalPrice = cart.reduce((s, i) => s + (i.price * i.quantity), 0)
    const { error } = await supabase.from('order').insert([{ 
      table_no: tableNo, 
      item: cart, 
      total_price: totalPrice, 
      status: 'รอทำ' 
    }])
    if (!error) { 
      alert('ส่งออเดอร์สำเร็จ!')
      setCart([])
      await fetchOrders()
      setActivePage('kitchen')
    } else {
      alert('ส่งไม่สำเร็จ: ' + error.message)
    }
  }

  const deleteOrder = async (orderId: number) => {
    if (!confirm('ยืนยันว่าจะลบออเดอร์นี้ใช่ไหมครับ?')) return;
    const { error } = await supabase.from('order').delete().eq('id', orderId);
    if (!error) {
      alert('ลบออเดอร์เรียบร้อย!');
      await fetchOrders();
    }
  };

  const handlePayment = async (tableNo: string) => {
    if (!confirm(`ยืนยันการชำระเงิน โต๊ะ ${tableNo} ใช่ไหม?`)) return;
    const ordersToClear = kitchenOrders.filter(o => o.table_no === tableNo);
    for (const order of ordersToClear) {
      await supabase.from('order').delete().eq('id', order.id);
    }
    alert(`โต๊ะ ${tableNo} ชำระเงินเรียบร้อยแล้วครับ!`);
    fetchOrders();
  };

  return (
    <div className="flex h-screen bg-slate-200 font-sans text-black">
      {/* Sidebar */}
      <div className="w-32 bg-slate-900 flex flex-col items-center py-10 gap-6 text-white shadow-2xl">
        <button onClick={() => setActivePage('pos')} className={`p-4 rounded-2xl transition-all ${activePage === 'pos' ? 'bg-orange-500 scale-110' : 'hover:bg-slate-800'}`}>
          <div className="text-center font-black text-sm">ขาย (POS)</div>
        </button>
        <button onClick={() => { setActivePage('kitchen'); fetchOrders(); }} className={`p-4 rounded-2xl transition-all ${activePage === 'kitchen' ? 'bg-orange-500 scale-110' : 'hover:bg-slate-800'}`}>
          <div className="text-center font-black text-sm">ครัว (ORDER)</div>
        </button>  
        <button onClick={() => setActivePage('billing')} className={`p-4 rounded-2xl transition-all ${activePage === 'billing' ? 'bg-green-600 scale-110 shadow-lg' : 'hover:bg-slate-800'}`}>
          <div className="text-center font-black text-sm">คิดเงิน (BILL)</div>
        </button>
        <button onClick={() => setActivePage('dashboard')} className={`p-4 rounded-2xl transition-all ${activePage === 'dashboard' ? 'bg-orange-500 scale-110' : 'hover:bg-slate-800'}`}>
          <div className="text-center font-black text-sm">สรุป (DASH)</div>
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* หน้า POS */}
        {activePage === 'pos' && (
          <>
            <div className="flex-1 p-8 overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-black text-[#8B0000]">LANTA PARADISE BEACH RESTAURANT</h1>
                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-300">
                  <span className="font-black px-2">เลือกโต๊ะ:</span>
                  <select value={tableNo} onChange={(e) => setTableNo(e.target.value)} className="bg-slate-100 font-black text-xl rounded-xl px-4 py-2">
                    {['1', '2', '3', '4', '5'].map(t => <option key={t} value={t}>โต๊ะ {t}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
                {['ทั้งหมด', 'อาหารจานเดียว', 'เครื่องดื่ม', 'ของทานเล่น'].map(cat => (
                  <button key={cat} onClick={() => setSelectedCat(cat)} className={`px-8 py-3 rounded-full font-bold text-lg whitespace-nowrap transition-all ${selectedCat === cat ? 'bg-black text-white shadow-md' : 'bg-white text-gray-600'}`}>
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-6">
                {filteredMenu.map(item => (
                  <button key={item.id} onClick={() => setCart([...cart, {...item, quantity: 1}])} className="bg-white p-6 rounded-[2.5rem] shadow-md text-left border-4 border-transparent hover:border-orange-500 transition-all active:scale-95">
                    <div className="text-2xl font-black">{item.name}</div>
                    <div className="text-orange-600 font-black text-2xl mt-1">฿{item.price}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* ตะกร้าสินค้า */}
            <div className="w-[400px] bg-white border-l-4 border-slate-300 p-8 flex flex-col">
              <h2 className="text-3xl font-black mb-6 uppercase">Table {tableNo}</h2>
              <div className="flex-1 overflow-y-auto space-y-4">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between font-black text-xl bg-slate-50 p-4 rounded-2xl relative group">
                    <span>{item.name}</span>
                    <span>฿{item.price}</span>
                    <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="absolute -top-2 -right-2 bg-red-500 text-white w-6 h-6 rounded-full text-xs hidden group-hover:block">x</button>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t-4 border-dashed">
                <div className="flex justify-between mb-6">
                  <span className="text-2xl font-black">รวม</span>
                  <span className="text-4xl font-black text-[#8B0000]">฿{cart.reduce((sum, i) => sum + (i.price * (i.quantity || 1)), 0)}</span>
                </div>
                <button onClick={handleCheckout} className="w-full bg-[#8B0000] text-white py-6 rounded-[2rem] text-3xl font-black shadow-xl active:bg-red-900 transition-colors">ส่งเข้าครัว</button>
              </div>
            </div>
          </>
        )}

        {/* หน้า Billing */}
        {activePage === 'billing' && (
          <div className="flex-1 p-10 bg-slate-100 overflow-y-auto">
            <div className="flex justify-between items-center mb-10">
              <h1 className="text-4xl font-black text-slate-800">เช็คบิล / ชำระเงิน</h1>
              <div className="bg-green-100 text-green-700 px-6 py-2 rounded-2xl font-bold">
                ยอดค้างชำระรวม: ฿{kitchenOrders.reduce((s, o) => s + (o.total_price || 0), 0)}
              </div>
            </div>
            {kitchenOrders.length === 0 ? (
              <div className="text-center py-40 text-slate-400 font-bold text-2xl">ไม่มีโต๊ะค้างชำระจ้าาา 🎉</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from(new Set(kitchenOrders.map(o => o.table_no))).map(table => {
                  const tableTotal = kitchenOrders.filter(o => o.table_no === table).reduce((sum, o) => sum + (o.total_price || 0), 0);
                  return (
                    <div key={table} className="bg-white p-8 rounded-[2.5rem] shadow-xl border-b-8 border-green-500 flex flex-col justify-between">
                      <div>
                        <div className="text-sm font-bold text-slate-400 uppercase">Table</div>
                        <div className="text-5xl font-black text-slate-800 mb-4">{table}</div>
                        <div className="text-3xl font-black text-green-600 mb-8">฿{tableTotal}</div>
                      </div>
                      <button onClick={() => handlePayment(table)} className="w-full bg-green-500 hover:bg-green-600 text-white py-4 rounded-2xl font-black text-xl shadow-lg transition-all active:scale-95">รับเงิน</button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* หน้า Kitchen */}
        {activePage === 'kitchen' && (
          <div className="flex-1 p-10 overflow-y-auto bg-slate-100">
            <div className="flex justify-between items-center mb-10">
              <h1 className="text-4xl font-black text-slate-800">รายการสั่งอาหาร (Kitchen)</h1>
              <button onClick={() => fetchOrders()} className="bg-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-orange-50 text-black border border-slate-200 active:scale-95 transition-all">🔄 รีเฟรชออเดอร์</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kitchenOrders.length === 0 ? (
                <div className="col-span-full text-center py-20 text-slate-400 font-bold text-2xl">ยังไม่มีออเดอร์ใหม่จ้า...</div>
              ) : (
                kitchenOrders.map((order) => (
                  <div key={order.id} className="bg-white p-6 rounded-3xl shadow-lg border-t-8 border-orange-500 relative">
                    <button onClick={() => deleteOrder(order.id)} className="absolute top-2 right-4 text-red-400 hover:text-red-600 font-bold">✕ ลบ</button>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-black text-slate-800">โต๊ะ {order.table_no}</span>
                      <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-bold text-sm">{order.status || 'รอทำ'}</span>
                    </div>
                    <div className="space-y-2 border-y-2 border-slate-100 py-4 my-4">
                      {order.item?.map((i: any, idx: number) => (
                        <div key={idx} className="flex justify-between font-bold text-lg text-slate-700">
                          <span>• {i.name}</span>
                          <span>x{i.quantity || 1}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => deleteOrder(order.id)} className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-2xl font-black text-xl transition-colors shadow-lg active:scale-95">ทำเสร็จแล้ว</button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* หน้า Dashboard */}
        {activePage === 'dashboard' && (
          <div className="flex-1 p-10 bg-slate-50 overflow-y-auto">
            <h1 className="text-4xl font-black mb-10 text-slate-800">สรุปยอดขาย (Dashboard)</h1>
            <div className="grid grid-cols-3 gap-8 mb-10">
              <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-200">
                <div className="text-slate-500 font-bold text-lg mb-2">ยอดรวมวันนี้</div>
                <div className="text-5xl font-black text-blue-600">฿{kitchenOrders.reduce((sum, o) => sum + (o.total_price || 0), 0)}</div>
              </div>
              <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-200">
                <div className="text-slate-500 font-bold text-lg mb-2">จำนวนออเดอร์</div>
                <div className="text-5xl font-black text-slate-800">{kitchenOrders.length}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}