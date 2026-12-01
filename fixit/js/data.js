const FIXIT_DATA = {
  reports: [
    { id:'r1', no:'FX-1001', owner:'s1', title:'Shower drain blocked', desc:'Water pools for minutes after every shower and smells bad.', res:'maelma 1', loc:'Room 214 bathroom', cat:'Plumbing', urg:'High', status:'In progress', photo:'', created:'2026-11-28T10:00:00Z', updated:'2026-11-29T16:00:00Z',
      events:[
        {at:'2026-11-28T10:00:00Z', actor:'Student', from:'', to:'New', note:'Report submitted', vis:'student'},
        {at:'2026-11-29T06:00:00Z', actor:'Residence staff', from:'New', to:'Under review', note:'Assigned to plumber.', vis:'student'},
        {at:'2026-11-29T16:00:00Z', actor:'Residence staff', from:'Under review', to:'In progress', note:'Plumber visiting tomorrow morning.', vis:'student'} ] },
    { id:'r2', no:'FX-1002', owner:'s1', title:'Desk lamp flickers', desc:'Lamp in the study corner flickers when switched on.', res:'maelma 4', loc:'Room 214', cat:'Electrical', urg:'Low', status:'New', photo:'', created:'2026-11-30T07:00:00Z', updated:'2026-11-30T07:00:00Z',
      events:[ {at:'2026-11-30T07:00:00Z', actor:'Student', from:'', to:'New', note:'Report submitted', vis:'student'} ] },
    { id:'r3', no:'FX-1003', owner:'s1', title:'Wi-Fi drops every evening', desc:'Connection fails between 8 and 10 pm on floor 2.', res:'maelma 5', loc:'Floor 2 corridor', cat:'Internet', urg:'Normal', status:'Waiting for student', photo:'', created:'2026-11-27T14:00:00Z', updated:'2026-11-28T20:00:00Z',
      events:[
        {at:'2026-11-27T14:00:00Z', actor:'Student', from:'', to:'New', note:'Report submitted', vis:'student'},
        {at:'2026-11-28T20:00:00Z', actor:'Residence staff', from:'Under review', to:'Waiting for student', note:'Which room and device are affected?', vis:'student'} ] },
    { id:'r4', no:'FX-1004', owner:'s2', title:'Broken window latch', desc:'Latch will not close; cold draft.', res:'maelma 3', loc:'Room 105', cat:'Furniture', urg:'Normal', status:'Under review', photo:'', created:'2026-11-29T10:00:00Z', updated:'2026-11-30T02:00:00Z',
      events:[
        {at:'2026-11-29T10:00:00Z', actor:'Student', from:'', to:'New', note:'Report submitted', vis:'student'},
        {at:'2026-11-30T02:00:00Z', actor:'Residence staff', from:'New', to:'Under review', note:'', vis:'student'} ] },
    { id:'r5', no:'FX-1005', owner:'s3', title:'Heater makes loud noise', desc:'Rattling from the radiator at night.', res:'maelma 1', loc:'Room 3B', cat:'Heating/cooling', urg:'High', status:'Resolved', photo:'', created:'2026-11-25T12:00:00Z', updated:'2026-11-26T18:00:00Z',
      events:[
        {at:'2026-11-25T12:00:00Z', actor:'Student', from:'', to:'New', note:'Report submitted', vis:'student'},
        {at:'2026-11-26T18:00:00Z', actor:'Residence staff', from:'In progress', to:'Resolved', note:'Valve replaced.', vis:'student'} ] }
  ]
};