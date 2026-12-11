import { NextResponse } from "next/server";
import { fetchBoard, isIndia } from "@/lib/jobs";
import { BOARDS } from "@/lib/boards";

export const maxDuration = 120;

// TEMPORARY: probes candidate tokens on every ATS for India listings. Never merged.
const C = `grafanalabs canonical wise transferwise coursera cloudera hevodata turing tekion observeai lambdatest plivo sigmoid toplyne cohesity harnessinc harness wizinc fivetran gojek agoda grab github smartsheet automationanywhere uipath tigeranalytics quantiphi thoughtworks couchbase yugabyte startree games24x7 dreamsports nobroker housing pristyncare upgrad simplilearn greatlearning physicswallah eruditus emeritus classplus teachmint credgenics kreditbee moneyview navi lendingkart indifi rupeek stashfin freo uni fplabs kissht zolve rupifi pocketfm kukufm stage glance inshorts krutrim neysa sprinto superops segwise fello zinnia mediaocean druva commvault freshdesk razorpayx tide revolut monzo n26 klarna adyen checkout airwallex rapyd payoneer paysafe worldline nium thunes ebanx dlocal toss kakao grabtaxi shopee lazada traveloka carousell glints ninjavan lalamove deliveryhero talabat careem noon tabby tamara swvl zomato blinkit bigbasket tata cleartrip zoomcar drivezy myntra ajio purplle mamaearth boat noise lenskart wakefit pepperfry livspace homelane nobrokerhood magicbricks squareyards proptiger 99acres housingcom shaadi naukri infoedge zomatotech paytmmoney pinelabs innovaccer healthifyme cultfit medibuddy tata1mg pharmeasy practo mfine qure ai4bharat wadhwani niramai sigtuple tricog cloudsek safesecurity sequretek lucideus appknox securden instasafe cyble cyfirma beagle`.split(/\s+/).filter((t) => t && !BOARDS.some((b) => b.token === t));

export async function GET() {
  const queue = C.flatMap((t) => (["greenhouse", "lever", "ashby"] as const).map((ats) => ({ ats, token: t, company: t })));
  const res: unknown[] = [];
  const worker = async () => {
    for (let b = queue.shift(); b; b = queue.shift()) {
      const jobs = await fetchBoard(b);
      if (!jobs || !jobs.length) continue;
      const india = jobs.filter((j) => isIndia(j.location));
      if (!india.length) continue;
      let name = "";
      if (b.ats === "greenhouse") { try { const r = await fetch(`https://boards-api.greenhouse.io/v1/boards/${b.token}`); if (r.ok) name = ((await r.json()) as { name?: string }).name || ""; } catch { /* ignore */ } }
      res.push({ ats: b.ats, token: b.token, name, total: jobs.length, india: india.length, url: india[0].url, sample: india.slice(0, 2).map((j) => `${j.title} | ${j.location}`), about: india[0].text.slice(0, 140) });
    }
  };
  await Promise.all(Array.from({ length: 24 }, worker));
  return NextResponse.json({ tried: C.length, found: res });
}
