import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Claim, DocumentItem, NotificationItem, PaymentItem, Policy, ProductKind, UserProfile } from '../types';

interface AppState {
  authed:boolean; authReady:boolean; user:UserProfile; lang:'EN'|'AR';
  policies:Policy[]; claims:Claim[]; documents:DocumentItem[]; payments:PaymentItem[];
  notifications:NotificationItem[]; quotes:any[]; supportTickets:any[]; renewals:any[];
}
interface AppContextValue extends AppState {
  toast:string; notify:(msg:string)=>void; setLang:(lang:'EN'|'AR')=>void;
  loginUser:(user:any,data:any)=>void; logout:()=>void; updateProfile:(patch:Partial<UserProfile>)=>void;
  purchasePolicy:(params:{name:string;kind:ProductKind;insuredItem:string;coverage:string;deductible:string;emirate:string;premiumAmount:number;paymentMethod:string;addons?:string[]})=>Policy;
  renewPolicy:(policyId:string,paymentMethod?:string)=>void;
  submitClaim:(params:{policyId?:string;type:string;date:string;emirate:string;referenceNo?:string;description:string;files:string[]})=>Claim;
  addClaimFiles:(claimId:string,files:string[])=>void; addClaimNote:(claimId:string,text:string)=>void;
  advanceClaimStatus:(claimId:string)=>void;
  addDocuments:(files:{name:string;size:string;dataUrl?:string;mimeType?:string}[],category?:string)=>void;
  markNotificationRead:(id:string)=>void; markAllNotificationsRead:()=>void; submitSupportTicket:(params:{subject:string;category:string;description:string})=>any; saveQuote:(quote:any)=>any; removeQuote:(quoteId:string)=>void;
}
const emptyState:AppState={authed:false,authReady:false,user:{name:'',mobile:'',email:'',emirate:'',verified:false},lang:'EN',policies:[],claims:[],documents:[],payments:[],notifications:[],quotes:[],supportTickets:[],renewals:[]};
const AppContext=createContext<AppContextValue|null>(null);
const today=()=>new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const makeId=(prefix:string)=>`${prefix}-${Date.now()}-${Math.floor(Math.random()*9000+1000)}`;
async function api(path:string,init:RequestInit={}) {
  const response=await fetch(path,{credentials:'include',...init,headers:{'Content-Type':'application/json',...(init.headers||{})}});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(result.error||'Something went wrong. Please try again.');
  return result;
}
function fromApiUser(user:any):UserProfile {
  return {name:user.name||user.fullName||'',mobile:user.mobile||'',email:user.email||'',emirate:user.emirate||'',verified:!!user.verified};
}
function fromApiData(data:any):Partial<AppState> {
  return {policies:data?.policies||[],claims:data?.claims||[],documents:data?.documents||[],payments:data?.payments||[],notifications:data?.notifications||[],quotes:data?.quotes||[],supportTickets:data?.supportTickets||[],renewals:data?.renewals||[]};
}
export function AppProvider({children}:{children:React.ReactNode}) {
  const [state,setState]=useState<AppState>(emptyState);
  const [toast,setToast]=useState('');
  const toastTimer=useRef<number|undefined>(undefined);
  const hydrated=useRef(false);

  useEffect(()=>{
    api('/api/auth/me').then((result)=>{
      if(result.authenticated) {
        setState(s=>({...s,...fromApiData(result.data),user:fromApiUser(result.user),authed:true,lang:(result.user?.lang||'EN') as 'EN'|'AR'}));
      }
    }).catch(()=>{}).finally(()=>{hydrated.current=true;setState(s=>({...s,authReady:true}));});
  },[]);

  useEffect(()=>{
    document.documentElement.dir=state.lang==='AR'?'rtl':'ltr';
    document.documentElement.lang=state.lang==='AR'?'ar':'en';
  },[state.lang]);

  useEffect(()=>{
    if(!state.authed||!state.authReady||!hydrated.current) return;
    const payload={policies:state.policies,claims:state.claims,documents:state.documents,payments:state.payments,notifications:state.notifications,quotes:state.quotes,supportTickets:state.supportTickets,renewals:state.renewals};
    const timer=window.setTimeout(()=>{api('/api/data',{method:'PUT',body:JSON.stringify(payload)}).catch(e=>console.error('Account data could not be saved:',e));},250);
    return ()=>window.clearTimeout(timer);
  },[state.authed,state.authReady,state.policies,state.claims,state.documents,state.payments,state.notifications,state.quotes,state.supportTickets,state.renewals]);

  const notify=(msg:string)=>{setToast(msg);if(toastTimer.current) window.clearTimeout(toastTimer.current);toastTimer.current=window.setTimeout(()=>setToast(''),3200);};
  const setLang=(lang:'EN'|'AR')=>setState(s=>({...s,lang}));
  const loginUser=(user:any,data:any)=>{setState(s=>({...s,...fromApiData(data),user:fromApiUser(user),authed:true,lang:(user?.lang||'EN') as 'EN'|'AR'}));};
  const logout=async()=>{try{await api('/api/auth/logout',{method:'POST',body:'{}'});}finally{setState({...emptyState,authReady:true,lang:state.lang});}};
  const updateProfile=(patch:Partial<UserProfile>)=>{
    setState(s=>({...s,user:{...s.user,...patch}}));
    api('/api/profile',{method:'PATCH',body:JSON.stringify({fullName:patch.name||state.user.name,emirate:patch.emirate??state.user.emirate})}).then(r=>setState(s=>({...s,user:fromApiUser(r.user)}))).catch(e=>notify(e.message));
  };
  const purchasePolicy:AppContextValue['purchasePolicy']=(p)=>{
    const prefix=p.kind==='motor'?'MTR':p.kind==='health'?'HLT':p.kind==='travel'?'TRV':'HOM';
    const label=p.kind==='motor'?'Motor':p.kind==='health'?'Health':p.kind==='travel'?'Travel':'Home';
    const id=makeId(prefix);
    const expiry=new Date();expiry.setFullYear(expiry.getFullYear()+1);
    const policy:Policy={id,name:p.name,type:label as Policy['type'],kind:p.kind,insuredItem:p.insuredItem,holderName:state.user.name,provider:'Inshift prototype · insurer integration pending',startDate:today(),expiry:expiry.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}),status:'Demo only',premium:`AED ${p.premiumAmount.toLocaleString()}`,premiumAmount:p.premiumAmount,coverage:p.coverage,deductible:p.deductible,emirate:p.emirate,addons:p.addons};
    const payment:PaymentItem={id:makeId('PAY'),policyId:id,title:policy.name,date:today(),amount:policy.premium,amountNum:p.premiumAmount,method:p.paymentMethod,status:'Demo payment'};
    const doc:DocumentItem={id:makeId('DOC'),name:`${label} demo policy summary · ${id}`,category:`${label} demo record`,size:'Pending generation',date:today(),status:'Pending',contentSummary:`Prototype policy summary for ${p.insuredItem}. Not valid insurance cover.`};
    const notification:NotificationItem={id:makeId('NTF'),title:'Demo policy record created',message:`Your ${policy.name} payment has been recorded in demo mode.`,date:'Just now',read:false};
    setState(s=>({...s,policies:[policy,...s.policies],payments:[payment,...s.payments],documents:[doc,...s.documents],notifications:[notification,...s.notifications]}));
    return policy;
  };
  const renewPolicy=(policyId:string,paymentMethod='Demo payment')=>{
    setState(s=>{
      const target=s.policies.find(p=>p.id===policyId);
      if(!target) return s;
      const expiry=new Date();expiry.setFullYear(expiry.getFullYear()+1);
      const payment:PaymentItem={id:makeId('PAY'),policyId,title:`${target.name} renewal`,date:today(),amount:target.premium,amountNum:target.premiumAmount,method:paymentMethod,status:'Demo payment'};
      const renewal={id:makeId('REN'),policyId,date:today(),amount:target.premium,status:'Demo renewal only',note:'No insurance cover has been extended.'};
      return {...s,policies:s.policies.map(p=>p.id===policyId?{...p,status:'Demo only',expiry:expiry.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}:p),payments:[payment,...s.payments],renewals:[renewal,...s.renewals],notifications:[{id:makeId('NTF'),title:'Demo renewal recorded',message:`A demo renewal payment for ${policyId} was recorded. No cover has been extended.`,date:'Just now',read:false},...s.notifications]};
    });
  };
  const submitClaim:AppContextValue['submitClaim']=(p)=>{
    const id=makeId('CLM');
    const claim:Claim={id,policyId:p.policyId,type:p.type,date:p.date||today(),emirate:p.emirate,referenceNo:p.referenceNo,description:p.description,status:'Submitted',step:1,amount:'To be assessed',files:p.files,timeline:[{date:today(),title:'Claim submitted',description:'Your claim information has been saved.',done:true},{date:'Pending',title:'Initial review',description:'The claim is queued for review.',done:false},{date:'Pending',title:'Assessment',description:'Assessment details will be updated here.',done:false},{date:'Pending',title:'Decision',description:'The claim decision will appear here.',done:false}]};
    setState(s=>({...s,claims:[claim,...s.claims],notifications:[{id:makeId('NTF'),title:'Claim submitted',message:`Claim ${id} has been recorded.`,date:'Just now',read:false},...s.notifications]}));
    return claim;
  };
  const addClaimFiles=(claimId:string,files:string[])=>setState(s=>({...s,claims:s.claims.map(c=>c.id===claimId?{...c,files:[...c.files,...files]}:c)}));
  const addClaimNote=(claimId:string,text:string)=>{if(!text.trim())return;setState(s=>({...s,claims:s.claims.map(c=>c.id===claimId?{...c,notes:[...(c.notes||[]),{author:s.user.name,date:today(),text:text.trim()}]}:c)}));};
  const advanceClaimStatus=(claimId:string)=>setState(s=>({...s,claims:s.claims.map(c=>{if(c.id!==claimId||c.step>=4)return c;const step=c.step+1;const statuses:Claim['status'][]=['Submitted','Under review','Assessment','Settled'];return {...c,step,status:statuses[step-1],timeline:c.timeline.map((x,i)=>i<step?{...x,done:true,date:x.date==='Pending'?today():x.date}:x)};})}));
  const addDocuments=(files:{name:string;size:string;dataUrl?:string;mimeType?:string}[],category='Uploaded documents')=>{
    const docs:DocumentItem[]=files.map((f,i)=>({id:makeId('DOC')+i,name:f.name,category,size:f.size,date:today(),status:'Pending',contentSummary:`Customer uploaded ${f.name}`,dataUrl:f.dataUrl,mimeType:f.mimeType}));
    setState(s=>({...s,documents:[...docs,...s.documents]}));
  };
  const saveQuote=(params:any)=>{
    const quote={id:makeId('QTE'),...params,createdAt:today(),status:'Saved'};
    setState(s=>({...s,quotes:[quote,...s.quotes]}));
    return quote;
  };
  const removeQuote=(quoteId:string)=>setState(s=>({...s,quotes:s.quotes.filter(q=>q.id!==quoteId)}));
  const submitSupportTicket=(params:{subject:string;category:string;description:string})=>{
    const ticket={id:makeId('SUP'),subject:params.subject.trim(),category:params.category,description:params.description.trim(),status:'Open',createdAt:today(),updatedAt:today()};
    setState(s=>({...s,supportTickets:[ticket,...s.supportTickets],notifications:[{id:makeId('NTF'),title:'Support request received',message:`Your support request ${ticket.id} has been recorded.`,date:'Just now',read:false},...s.notifications]}));
    return ticket;
  };
  const markNotificationRead=(id:string)=>setState(s=>({...s,notifications:s.notifications.map(n=>n.id===id?{...n,read:true}:n)}));
  const markAllNotificationsRead=()=>setState(s=>({...s,notifications:s.notifications.map(n=>({...n,read:true}))}));
  return <AppContext.Provider value={{...state,toast,notify,setLang,loginUser,logout,updateProfile,purchasePolicy,renewPolicy,submitClaim,addClaimFiles,addClaimNote,advanceClaimStatus,addDocuments,markNotificationRead,markAllNotificationsRead,submitSupportTicket,saveQuote,removeQuote}}>{children}</AppContext.Provider>;
}
export function useApp(){const ctx=useContext(AppContext);if(!ctx)throw new Error('useApp must be within AppProvider');return ctx;}
