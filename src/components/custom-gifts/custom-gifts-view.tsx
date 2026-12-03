"use client";

import Link from "next/link";
import { useState } from "react";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import { useToast } from "@/components/providers/toast";
import styles from "./custom-gifts.module.css";

const BASES = [
  { name: "Forever Bouquet", short: "Bouquet", glyph: "🌷" },
  { name: "Evil-Eye Charm", short: "Evil-Eye", glyph: "🧿" },
  { name: "Crochet Plushie", short: "Plushie", glyph: "🐰" },
  { name: "Resin Keepsake", short: "Resin", glyph: "🌼" },
  { name: "Wax-Sealed Box", short: "Gift Box", glyph: "💌" },
];
const RIBBONS = [
  { name: "Blush Pink", color: "#F7B8CC" }, { name: "Lilac Mist", color: "#D7BDF7" },
  { name: "Sage Cream", color: "#B7D3A8" }, { name: "Peach Gold", color: "#FAD0A8" },
];
const OCCASIONS = ["Birthday", "Anniversary", "Date Night", "Festival"];

function CraftIllustration({ index, tint }: { index: number; tint: string }) {
  const shared = { fill: tint };
  return <svg viewBox="0 0 160 150" className={styles.craftArt} aria-hidden="true">
    {index === 0 && <><path d="M53 94h55l-7 38H60z" fill="#edd7c5"/><path d="M80 98V45M78 83 53 60m30 22 22-27" stroke="#75956c" strokeWidth="4"/><g {...shared}><path d="M69 51q11-26 22 0-11 17-22 0"/><path d="M43 64q12-25 23 0-11 16-23 0"/><path d="M99 58q12-26 23 0-11 17-23 0"/></g></>}
    {index === 1 && <><path d="M80 34c25 0 32 29 0 63-32-34-25-63 0-63z" fill="#fff" stroke="#4d86bd" strokeWidth="6"/><circle cx="80" cy="62" r="13" fill="#4d86bd"/><circle cx="80" cy="62" r="5" fill="#fff"/><path d="m62 90-12 32m48-32 12 32M80 98v27" stroke="#db9b78" strokeWidth="4"/><path d="M80 21v12" stroke={tint} strokeWidth="5"/></>}
    {index === 2 && <><ellipse cx="80" cy="112" rx="29" ry="24" fill={tint}/><circle cx="80" cy="65" r="27" fill="#fff4f2" stroke="#d48ca5" strokeWidth="3"/><path d="M60 49 57 20q20 0 25 27m4 0q5-27 25-27l-3 30" fill={tint} stroke="#d48ca5" strokeWidth="3"/><circle cx="71" cy="66" r="2.5" fill="#49313b"/><circle cx="89" cy="66" r="2.5" fill="#49313b"/><path d="M75 76q5 5 10 0" fill="none" stroke="#b4695c" strokeWidth="2"/></>}
    {index === 3 && <><path d="M80 27c31 0 39 37 0 77-39-40-31-77 0-77z" fill="#fff" stroke="#d994ac" strokeWidth="3"/><path d="M80 34v60" stroke="#d994ac" strokeWidth="2"/><g fill={tint}><circle cx="69" cy="56" r="7"/><circle cx="90" cy="68" r="8"/><circle cx="77" cy="87" r="6"/></g><circle cx="80" cy="108" r="9" fill="#d9b66a"/><path d="M80 117v15" stroke="#d9b66a" strokeWidth="3"/></>}
    {index === 4 && <><rect x="37" y="50" width="86" height="70" rx="9" fill="#fffaf5" stroke="#d78ca5" strokeWidth="3"/><path d="m39 55 41 30 41-30" fill="none" stroke="#d78ca5" strokeWidth="3"/><path d="M80 64c-16-14-21 7 0 18 21-11 16-32 0-18z" fill={tint}/><path d="M80 50V38" stroke="#d78ca5" strokeWidth="3"/></>}
  </svg>;
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`${styles.field} ${className}`}><span>{label}</span>{children}</label>;
}

export function CustomGiftsView() {
  const { toast } = useToast();
  const [base, setBase] = useState(0); const [ribbon, setRibbon] = useState(0);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState("");
  const [occasion, setOccasion] = useState(""); const [neededBy, setNeededBy] = useState("");
  const [message, setMessage] = useState(""); const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false); const [confirmation, setConfirmation] = useState(""); const [submitError, setSubmitError] = useState("");
  const selectedBase = BASES[base]; const selectedRibbon = RIBBONS[ribbon];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setSubmitError("");
    const description = [details.trim(), message.trim() ? `Handwritten card message: ${message.trim()}` : ""].filter(Boolean).join("\n\n");
    try {
      const response = await fetch("/api/custom-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        name: name.trim(), phone: phone.trim().replace(/[^\d+]/g, ""), ...(email.trim() ? { email: email.trim() } : {}), occasion: occasion.trim(), itemType: selectedBase.name,
        colours: `${selectedRibbon.name} ribbon and palette`, neededBy: new Date(`${neededBy}T23:59:59.999`).toISOString(), quantity: 1, description,
      }) });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error?.message ?? "We couldn’t send your request. Please try again.");
      setConfirmation(result?.request?.requestNumber ?? ""); toast("Your custom request is in our atelier ♡");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We couldn’t send your request. Please try again.");
    } finally { setBusy(false); }
  }

  return <main className={styles.page}>

    <div className={styles.sky}><div className={styles.atmosphere}><CloudLayer/><PetalField/><CornerAccents/></div>


      <section className={styles.content}>
        <div className={styles.hero}><span className={styles.kicker}>✧ BESPOKE GIFTING ATELIER ✧</span><h1>Dream it, and we’ll <em>handcraft it.</em></h1><p className={styles.script}>~ Custom bouquets, keepsakes &amp; wax-sealed hampers ~</p><p className={styles.intro}>Tell us the little details that make it yours. We’ll sketch your idea and share a preview before we begin crafting.</p></div>
        <div className={styles.mascot}><span><CrafterMascotArt/></span><div>Can’t find what you’re looking for?<br/><b>Ask us to make it! 💌</b><i/></div></div>

        <div className={styles.layout}>
          <form className={styles.workbench} onSubmit={submit}>
            <div className={styles.formHead}><div><h2>Start a custom gift request</h2><p>Customize your craft base &amp; ribbon palette — we’ll send sketches on WhatsApp within 2 hrs ♡</p></div><span>✨ Free Wax-Sealed Note</span></div>
            <div className={styles.rule}/>

            <section className={styles.step}><div className={styles.stepTitle}><b>1</b><span>Pick a Craft Base</span></div><div className={styles.baseGrid}>{BASES.map((item,index)=><button type="button" key={item.name} className={`${styles.baseCard} ${index===base?styles.baseSelected:""}`} aria-pressed={index===base} onClick={()=>setBase(index)}><CraftIllustration index={index} tint={selectedRibbon.color}/><span>{item.name}</span></button>)}</div></section>

            <section className={styles.step}><div className={styles.stepTitle}><b>2</b><span>Choose Satin Ribbon &amp; Palette Finish</span></div><div className={styles.ribbonRow}>{RIBBONS.map((item,index)=><button type="button" key={item.name} onClick={()=>setRibbon(index)} aria-pressed={index===ribbon} className={`${styles.ribbon} ${index===ribbon?styles.ribbonSelected:""}`}><i style={{background:item.color}}/><span>{item.name}</span></button>)}</div></section>

            <section className={styles.step}><div className={styles.stepTitle}><b>3</b><span>Your Details &amp; Occasion</span><div className={styles.occasionPills}>{OCCASIONS.map((item)=><button type="button" key={item} className={occasion===item?styles.occasionSelected:""} onClick={()=>setOccasion(item)}>{item}</button>)}</div></div>
              <div className={styles.fields}>
                <Field label="Your name *"><input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></Field>
                <Field label="Phone number (WhatsApp) *"><input required type="tel" minLength={8} maxLength={15} autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 98765 43210"/></Field>
                <Field label="Email (optional)"><input type="email" maxLength={200} autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></Field>
                <Field label="Occasion *"><input required maxLength={100} value={occasion} onChange={e=>setOccasion(e.target.value)} placeholder="Birthday, anniversary…"/></Field>
                <Field label="Item type *"><input required readOnly value={selectedBase.name} placeholder="Choose a craft above"/></Field>
                <Field label="Needed by *"><input required type="date" value={neededBy} min={new Date().toISOString().slice(0,10)} onChange={e=>setNeededBy(e.target.value)}/></Field>
                <Field label="Custom details & handwritten card message" className={styles.full}><textarea required minLength={10} maxLength={2000} value={details} onChange={e=>setDetails(e.target.value)} placeholder="Tell us your colors, initials, little charms, and the story behind your gift…"/></Field>
                <Field label="Card message (optional)" className={styles.full}><textarea maxLength={500} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write a note for the person you love…"/></Field>
              </div>
            </section>

            {submitError&&<p role="alert" className={styles.error}>{submitError}</p>}
            {confirmation&&<div role="status" className={styles.confirm}><span>♡</span><div><b>Your wish is in our atelier! ♡</b><small>{confirmation?`Request ${confirmation} received. We’ll be in touch on WhatsApp.`:"We’ll be in touch on WhatsApp with your preview."}</small></div></div>}
            <div className={styles.submitRow}><button className={styles.submit} disabled={busy}>{busy?"Sending your wish…":"Submit Custom Request 💌"}</button><small>No advance payment until you approve your sketch ♡</small></div>
          </form>

          <aside className={styles.side}>
            <section className={styles.ticket}><div className={styles.ticketTop}><b>LIVE GIFT TICKET PREVIEW ✨</b><span>ATELIER · AM-{String(base+204).padStart(3,"0")}</span></div><div className={styles.seal}>♡</div><div className={styles.previewStage}><small>ATELIER SKETCH PREVIEW</small><CraftIllustration index={base} tint={selectedRibbon.color}/></div><div className={styles.recipient}><span className={styles.miniArt}><CraftIllustration index={base} tint={selectedRibbon.color}/></span><div><i>Handcrafted for…</i><b>{name.trim()||"Someone Special"}</b></div></div><div className={styles.ticketRows}><p><span>Creation:</span><b>{selectedBase.name}</b></p><p><span>Occasion:</span><b>{occasion||"Just Because ♡"}</b></p><p><span>Ribbon &amp; Palette:</span><b><i className={styles.colorDot} style={{background:selectedRibbon.color}}/>{selectedRibbon.name}</b></p><p><span>Target Date:</span><b>{neededBy?new Date(`${neededBy}T12:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"Flexible Studio Schedule"}</b></p></div><div className={styles.messagePreview}><small>HANDWRITTEN CARD NOTE</small><p>{message.trim()?`“${message.trim()}”`:"“Made with love in Delhi, wrapped in satin ribbon just for you ♡”"}</p></div></section>
            <section className={styles.how}><h2>How Bespoke Orders Work 🌸</h2>{[["Share your dream idea","Pick a craft base, ribbon palette, and occasion."],["Preview & approve on WhatsApp","Approve your sketch before we craft."],["Delivered with satin wrap","Same-day Porter delivery in Delhi or pan-India shipping."]].map(([title,copy],index)=><div className={styles.howStep} key={title}><b>{index+1}</b><p><strong>{title}</strong><span>{copy}</span></p></div>)}</section>
          </aside>
        </div>
      </section>
    </div>
  </main>;
}
