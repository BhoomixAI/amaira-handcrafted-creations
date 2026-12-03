"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, buildQuery, errorMessage } from "@/lib/api";
import { formatDate, formatPaise } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useToast } from "@/components/providers/toast";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import styles from "./track.module.css";

const STAGES = [
  { title: "Order Confirmed & Ribbon-Reserved", note: "Your order is confirmed and its pastel materials are set aside.", icon: "🌸", statuses: ["ORDER_PLACED", "ORDER_CONFIRMED"] },
  { title: "Handcrafted with Love in Delhi", note: "Shaped petal by petal by our studio artisans.", icon: "🧶", statuses: ["PROCESSING"] },
  { title: "Wax-Sealed & Packed in Silk Tissue", note: "Wrapped with care and sealed for its journey.", icon: "🎀", statuses: ["READY_TO_SHIP"] },
  { title: "Out for Same-Day Delhi Porter Delivery", note: "Your rider will call when they arrive at your doorstep.", icon: "🛵", statuses: ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] },
] as const;
type DemoKey = "AHC-1044" | "AHC-1089" | "AHC-1012";
type DemoOrder = { orderNumber: DemoKey; phone: string; label: string; eta: string; courier: string; items: string[]; current: number; delivered?: boolean; times: string[] };
const DEMOS: Record<DemoKey, DemoOrder> = {
  "AHC-1044": { orderNumber: "AHC-1044", phone: "9876543210", label: "🎀 Wax-Sealed & Packed", eta: "Today, 5:30 PM – 7:00 PM", courier: "Delhi Porter Same-Day Express", items: ["Forever Pipe-Cleaner Tulip Bouquet (Blush & Cream)", "Handwritten Wax-Sealed Gift Note"], current: 2, times: ["Today, 10:15 AM", "Today, 1:40 PM", "Today, 3:20 PM", "Est. 5:30 PM"] },
  "AHC-1089": { orderNumber: "AHC-1089", phone: "9811223344", label: "🛵 Out for Delivery", eta: "Arriving in about 25 mins", courier: "Porter Same-Day Express", items: ["Pastel Bunny Amigurumi with Satin Bow", "Evil-Eye & Pearl Bag Charm"], current: 3, times: ["Today, 11:00 AM", "Today, 2:10 PM", "Today, 4:05 PM", "Live now"] },
  "AHC-1012": { orderNumber: "AHC-1012", phone: "9910022334", label: "✨ Delivered with Love", eta: "Delivered yesterday, 6:12 PM", courier: "Delhi Porter Same-Day Express", items: ["Pressed Flower Resin Locket", "Cherry Blossom Crochet Coasters (Set of 2)"], current: 3, delivered: true, times: ["Yesterday, 10:30 AM", "Yesterday, 2:15 PM", "Yesterday, 4:45 PM", "Yesterday, 6:12 PM"] },
};
const DEMO_KEYS = Object.keys(DEMOS) as DemoKey[];

function actualStage(status: OrderStatus) {
  if (status === "CANCELLED") return -1;
  const found = STAGES.findIndex((stage) => (stage.statuses as readonly string[]).includes(status));
  return found < 0 ? 0 : found;
}

function timeForStage(order: Order, index: number) {
  const related = order.statusHistory.filter((entry) => (STAGES[index].statuses as readonly string[]).includes(entry.toStatus));
  const latest = related.at(-1);
  return latest ? formatDate(latest.createdAt) : index <= actualStage(order.status) ? formatDate(order.updatedAt) : "On its way";
}

function FloralVine({ right = false }: { right?: boolean }) {
  return <div className={`${styles.vine} ${right ? styles.vineRight : styles.vineLeft}`} aria-hidden="true"><svg viewBox="0 0 250 650" preserveAspectRatio="none"><path d="M8 0C105 55 170 120 115 230S165 380 70 490 30 590 12 650" fill="none" stroke="#9b7b86" strokeWidth="2.2"/><path d="M108 135q45-18 78 13m-94 154q-45 2-61 34m85 99q42-15 70 15" fill="none" stroke="#9b7b86" strokeWidth="1.5"/><g fill="#a9c492"><ellipse cx="55" cy="81" rx="11" ry="5" transform="rotate(-30 55 81)"/><ellipse cx="165" cy="151" rx="11" ry="5" transform="rotate(25 165 151)"/><ellipse cx="59" cy="321" rx="11" ry="5" transform="rotate(-28 59 321)"/><ellipse cx="157" cy="431" rx="11" ry="5" transform="rotate(25 157 431)"/><ellipse cx="54" cy="531" rx="11" ry="5" transform="rotate(-28 54 531)"/></g>{[[37,45],[151,146],[82,259],[91,387],[54,520]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><circle cy="-9" r="9" fill="#f9b8cc"/><circle cx="9" cy="-2" r="9" fill="#fad0de"/><circle cx="5" cy="8" r="9" fill="#f49fb9"/><circle cx="-6" cy="8" r="9" fill="#fad0de"/><circle cx="-9" cy="-2" r="9" fill="#f9b8cc"/><circle r="4" fill="#fbe094"/></g>)}</svg><span className={styles.vineBow}><i/><i/><b/></span></div>;
}

function DemoTimeline({ demo }: { demo: DemoOrder }) {
  return <ol className={styles.timeline} aria-label="Four-stage parcel journey">{STAGES.map((stage,index)=><li key={stage.title} className={`${styles.stage} ${index<demo.current||demo.delivered?styles.stageDone:""} ${index===demo.current&&!demo.delivered?styles.stageCurrent:""}`}><span className={styles.stageMarker}>{stage.icon}</span>{index<STAGES.length-1&&<span className={styles.stageLine}/>}<div><div className={styles.stageHead}><b>{index===3&&demo.delivered?"Delivered with Love ♡":stage.title}</b><time>{demo.times[index]}</time></div><p>{index===demo.current&&demo.delivered?"Handed over safely at your doorstep. Hope it brought a smile!":index===demo.current&&index===3?"Your parcel is on its way to your doorstep right now!":stage.note}</p></div></li>)}</ol>;
}

function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "CANCELLED") return <p className={styles.cancelled}>This order was cancelled. Please contact our studio if you need help.</p>;
  const active = actualStage(order.status);
  return <ol className={styles.timeline} aria-label="Four-stage parcel journey">{STAGES.map((stage,index)=><li key={stage.title} className={`${index<active?styles.stageDone:""} ${index===active?styles.stageCurrent:""} ${styles.stage}`}><span className={styles.stageMarker}>{stage.icon}</span>{index<STAGES.length-1&&<span className={styles.stageLine}/>}<div><div className={styles.stageHead}><b>{stage.title}</b><time>{timeForStage(order,index)}</time></div><p>{index===active?order.statusLabel:stage.note}</p></div></li>)}</ol>;
}

export function TrackView() {
  const router = useRouter(); const params = useSearchParams();
  const initialOrder = (params.get("order") ?? "").toUpperCase();
  const initialDemo = DEMO_KEYS.find((key)=>key===initialOrder) ?? null;
  const [orderInput,setOrderInput] = useState(initialOrder || initialDemo || "AHC-1044"); const [phoneInput,setPhoneInput] = useState(params.get("phone") ?? (initialOrder && !initialDemo ? "" : DEMOS[initialDemo ?? "AHC-1044"].phone));
  const [demoKey,setDemoKey] = useState<DemoKey|null>(initialDemo ?? "AHC-1044");
  const [submitted,setSubmitted] = useState(initialOrder&&phoneInput?{orderNumber:initialOrder,phone:params.get("phone")??""}:null);
  const [cancelOpen,setCancelOpen] = useState(false); const [reason,setReason] = useState(""); const [cancelBusy,setCancelBusy] = useState(false); const [cancelError,setCancelError] = useState("");
  const {toast}=useToast();
  const path=submitted&&!demoKey?`/api/orders/track${buildQuery({orderNumber:submitted.orderNumber,phone:submitted.phone})}`:null;
  const {data,error,loading,refresh}=useApi<{order:Order}>(path); const order=data?.order??null; const demo=demoKey?DEMOS[demoKey]:null;
  useEffect(()=>{if(!submitted||demoKey)return;const id=window.setInterval(()=>void refresh(),25000);return()=>window.clearInterval(id)},[submitted,demoKey,refresh]);
  function selectDemo(key:DemoKey){const selected=DEMOS[key];setOrderInput(selected.orderNumber);setPhoneInput(selected.phone);setDemoKey(key);setSubmitted({orderNumber:selected.orderNumber,phone:selected.phone});setCancelOpen(false);router.replace(`/track?order=${selected.orderNumber}&phone=${selected.phone}`,{scroll:false});}
  function track(event:React.FormEvent){event.preventDefault();const orderNumber=orderInput.trim().toUpperCase();const phone=phoneInput.trim();if(!orderNumber||!phone)return;const matchingDemo=DEMO_KEYS.find((key)=>key===orderNumber);setDemoKey(matchingDemo??null);setSubmitted({orderNumber,phone});setCancelOpen(false);router.replace(`/track?order=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`,{scroll:false});}
  async function requestCancellation(event:React.FormEvent){event.preventDefault();if(!order||!submitted)return;setCancelBusy(true);setCancelError("");try{await api.post(`/api/orders/${order.orderNumber}/cancel-request`,{phone:submitted.phone,reason:reason.trim()});toast("Cancellation requested");setCancelOpen(false);setReason("");void refresh()}catch(err){setCancelError(errorMessage(err))}finally{setCancelBusy(false)}}
  const eta=demo?.eta??(order?(order.deliveryMethod==="PORTER_SAME_DAY"?"Same-day Porter delivery":"Standard delivery · 2–5 days"):"Your delivery window will appear here");
  const contents=demo?.items??order?.items.map((item)=>`${item.productName}${item.variantName?` (${item.variantName})`:""} · Qty ${item.quantity}`)??[];
  const activeOrderNumber=demo?.orderNumber??order?.orderNumber??submitted?.orderNumber??"AHC-1044";
  const phoneShown=demo?.phone??submitted?.phone??"";

  return <main className={styles.page}>

    <div className={styles.sky}><div className={styles.atmosphere}><CloudLayer/><PetalField/><CornerAccents/><div className={styles.cloudCenter}><svg viewBox="0 0 620 160"><path d="M40 130C40 98 82 88 108 104c20-34 82-36 106-4 24-18 72-10 82 18 24-6 52 4 52 20H40zM330 112c0-28 38-36 62-20 22-32 80-32 104-2 26-14 70-2 74 26H330z" fill="white"/></svg></div><div className={styles.cloudLeft}><svg viewBox="0 0 320 130"><path d="M10 105c0-27 35-35 58-21 18-32 74-34 96-4 22-16 68-8 76 18 22-6 45 4 45 17H10z" fill="white"/></svg></div><div className={styles.cloudRight}><svg viewBox="0 0 320 130"><path d="M20 105c0-27 35-35 58-21 18-32 74-34 96-4 22-16 68-8 76 18 22-6 45 4 45 17H20z" fill="white"/></svg></div><div className={styles.wideDecor}><FloralVine/><FloralVine right/><div className={styles.charmLeft}>🌷 <span><small>DELHI STUDIO</small>Hand-twisted with love</span></div><div className={styles.charmRight}>💌 <span><small>KEEPSAKE READY</small>Wax-sealed &amp; gift wrapped</span></div></div></div>

      <div className={styles.content}><header className={styles.hero}><span className={styles.eyebrow}>✧ PARCEL JOURNEY TRACKER ✧</span><h1>Track your <em>order</em></h1><p>~ Follow your handmade parcel from our Delhi studio to your doorstep ~</p><small>Enter the order number from your confirmation and the phone number used at checkout.</small></header>
        <div className={styles.columns}><div className={styles.leftColumn}>
          <section className={styles.lookup}><div className={styles.lookupHead}><h2>Find your parcel</h2><span>Live Studio Sync 🌸</span></div><div className={styles.demos}><b>QUICK DEMO:</b>{DEMO_KEYS.map((key)=><button key={key} type="button" onClick={()=>selectDemo(key)} className={demoKey===key?styles.demoActive:""}>Demo #{key} ({key==="AHC-1044"?"Wax-Sealed":key==="AHC-1089"?"Out for Delivery":"Delivered"})</button>)}</div><form className={styles.form} onSubmit={track}><label>Order number *<input required value={orderInput} onChange={(e)=>{setOrderInput(e.target.value.toUpperCase());setDemoKey(null);setSubmitted(null)}} placeholder="AHC-1044" autoComplete="off"/></label><label>Phone number *<input required type="tel" value={phoneInput} onChange={(e)=>{setPhoneInput(e.target.value);setDemoKey(null);setSubmitted(null)}} placeholder="10-digit mobile" autoComplete="tel"/></label><button disabled={loading}>{loading?"Checking…":"Track order"}</button></form></section>
          {demo&&<section className={styles.journey}><div className={styles.journeyHead}><div><small>LIVE CRAFTING &amp; DELIVERY TIMELINE</small><h2>Order <span>#{demo.orderNumber}</span></h2></div><span className={styles.statusBadge}>{demo.label}</span></div><DemoTimeline demo={demo}/></section>}
          {!demo&&order&&<section className={styles.journey}><div className={styles.journeyHead}><div><small>LIVE CRAFTING &amp; DELIVERY TIMELINE</small><h2>Order <span>#{order.orderNumber}</span></h2><p>Placed {formatDate(order.placedAt)} · {formatPaise(order.totalPaise)}</p></div><span className={styles.statusBadge}>{order.statusLabel}</span></div><OrderTimeline order={order}/>{order.canRequestCancellation&&!order.cancelRequestedAt&&(cancelOpen?<form className={styles.cancelForm} onSubmit={requestCancellation}><label>Why would you like to cancel?<textarea required minLength={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Tell the shop a little about the reason."/></label>{cancelError&&<p role="alert">{cancelError}</p>}<button disabled={cancelBusy||reason.trim().length<3}>{cancelBusy?"Sending…":"Send cancellation request"}</button><button type="button" onClick={()=>setCancelOpen(false)}>Keep my order</button></form>:<button className={styles.cancelTrigger} onClick={()=>setCancelOpen(true)}>Request cancellation</button>)}{order.cancelRequestedAt&&<p className={styles.cancelNote}>Cancellation requested. The shop will confirm shortly.</p>}<p className={styles.autoNote}>This page updates on its own whenever the shop changes your order’s status.</p></section>}
          {!demo&&error&&<section className={styles.errorCard} role="alert"><b>We couldn’t find that parcel.</b><p>{error}</p><small>Check the order number and the phone number used at checkout, then try again.</small><button type="button" onClick={()=>void refresh()}>Try again</button></section>}
          {!demo&&!order&&!error&&submitted&&loading&&<section className={styles.loadingCard}>Looking for your handmade parcel…</section>}
        </div>
        <aside className={styles.rightColumn}><section className={styles.ticket}><div className={styles.ticketHead}><b>PARCEL DISPATCH TICKET ✨</b><span>Satin Wrapped</span></div><span className={styles.waxSeal}>♡</span><div className={styles.ticketInner}><div className={styles.ticketSummary}><span className={styles.giftIcon}>🎁</span><div><small>#{activeOrderNumber}</small><h2>{eta}</h2><p>{demo?.courier??(order?.deliveryMethod==="PORTER_SAME_DAY"?"Delhi Porter Same-Day Express":"Standard parcel dispatch")}</p></div></div><div className={styles.itemsBox}><b>Treasures inside your parcel:</b>{contents.length?contents.map((content,index)=><p key={index}><span>{index===0?"🌷":"💌"}</span>{content}</p>):<p className={styles.muted}>Your parcel details appear after tracking an order.</p>}<hr/><p className={styles.detailRow}><b>Recipient Mobile:</b><strong>{phoneShown||"Shown after lookup"}</strong></p><p className={styles.detailRow}><b>Origin Atelier:</b><strong>Amaira Studio, New Delhi ♡</strong></p>{order&&<p className={styles.detailRow}><b>Order total:</b><strong>{formatPaise(order.totalPaise)}</strong></p>}</div></div></section>
          <section className={styles.support}><div className={styles.supportIcon}>🛵</div><div><h2>Delhi Same-Day Porter Support</h2><p>Need to update your delivery pin, share gate instructions, or add a last-minute birthday note? Reach out before rider dispatch.</p></div><div className={styles.supportBubble}><span><CrafterMascotArt/></span><Link href="/custom-gifts">Need help with your parcel or want a custom gift?<b>Ask us! 💌</b></Link></div></section></aside></div>
      </div>
    </div>
  </main>;
}
