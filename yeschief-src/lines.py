import json
L={}
def a(i,who,t): L[i]={'w':who,'t':t}
# cards (narrator voice)
C={
'tiny':'Tiny','flash':'Flash','sleepy':'Sleepy',
'put':'put','throw':'throw','drop':'drop','clean':'clean','open':'open','close':'close','turnon':'turn on','turnoff':'turn off','cut':'cut','cook':'cook','eat':'eat','wakeup':'wake up',
'eggs':'the eggs','fish':'the fish','bread':'the bread','plates':'the plates','onion':'the onion','flour':'the flour','cake':'the cake','box':'the box','fridge':'the fridge','stove':'the stove','window':'the window','lights':'the lights','radio':'the radio','floor':'the floor','table':'the table','captain':'the captain','sleepy_o':'Sleepy',
'fridge_in':'in the fridge','fridge_on':'on the fridge','table_on':'on the table','table_under':'under the table','sink_in':'in the sink','stove_on':'on the stove','shelf_on':'on the shelf','bin_in':'in the bin','floor_on':'on the floor','window_out':'out of the window','captain_on':'on the captain','sleepy_on':'on Sleepy'}
for k,v in C.items(): a('w_'+k,'n',v)
G={
'yes1':('Yes, Chief!','Yes, Chief!','Yes, Chief...'),'yes2':('Right away, Chief!','On my way, Chief!',"Okay, okay. I'm going."),'yes3':('No problem, Chief!',"You got it, Chief!",'Sure thing, Chief.'),'yes4':("I'm on it!","I'm already running!",'Yes, yes, Chief.'),
'cant':("Sorry, Chief, I can't do that.","What? How? I can't do that, Chief!","Hmm. I don't think I can do that, Chief."),
'closed':("Ow! Chief, it's closed!","Ouch! It's closed, Chief!","Ow... It's closed, Chief."),
'oops':('Oops!','Whoops!','Oh no.'),
'broke':("Oh no, I broke it. I'm so sorry, Chief.","Oh no, it's broken! Sorry, Chief!","Oh, it's broken. Sorry, Chief."),
'yum':("Mmm, that was delicious!","Mmm! That's so good!","Mmm, that was really nice."),
'yuck':("Ugh, that's terrible!","Yuck! That's disgusting!","Ugh. I don't feel very well."),
'cry':("Chief, why am I crying?","Wait, why am I crying?","Why am I crying, Chief?"),
'nowake':("It's not waking up, Chief.","Hello? Hello! It isn't waking up, Chief!","It won't wake up. I understand it."),
'shiny':("There! It looks like new!","Done! Look how clean it is!","There you go. Nice and clean."),
'already':("But Chief, it's already done.","That's already done, Chief!","Someone already did that, Chief."),
'cold':("It's still cold, Chief. The stove is off!","Nothing's happening! Oh, the stove is off!","Chief, the stove isn't on. It's still cold."),
'cookcap':("I can cook for the captain, but I can't cook the captain!","Cook him? No! I can cook for him!","I can cook for him, Chief, but I'm not going to cook him."),
'song':("Oh, I love this song!","Yes! I love this song!","Oh, this is my favourite song."),
'done':("All done, Chief!","Done! What's next?","There. All done, Chief."),
'done2':("Finished, Chief!","Finished! That was easy!","Okay, that's finished."),
'hot':("Here you are. Careful, it's hot!","Careful, it's really hot!","It's ready, Chief, but it's very hot.")}
for k,v in G.items():
  for s,t in zip('tfs',v): a(s+'_'+k,s,t)
a('t_foot','t','Ow! My foot! My foot!');a('f_foot','f','Ow! My foot! My foot!');a('s_foot','s','Ow! Oh, my foot.')
a('f_heavy','f',"Come on! Come on! No, it's too heavy for me!");a('s_heavy','s',"Oh, that's way too heavy for me.")
a('f_raw','f',"Two seconds, and it's ready! Hmm, no. It's still cold inside.")
a('s_wake','s',"What? I wasn't sleeping! I was just thinking.");a('s_tired','s',"I'm so tired. Good night, Chief.")
a('t_intro','t',"Hi, Chief! I'm Tiny. I'm really strong, but, um, small things always break in my hands.")
a('f_intro','f',"Hey, Chief! I'm Flash! I'm the fastest sailor on this ship, and I never wait!")
a('s_intro','s',"Hello, Chief. I'm Sleepy. I'm very careful, but I'm always so tired.")
a('c_intro1','c',"Ah, good morning, Chief! The Admiral is coming today, and just look at this kitchen. It's a disaster!")
a('c_intro2','c',"These three are your sailors. They do exactly what you say. And I mean exactly.")
for k,v in {'hat':"Excuse me, what is that on my head?",'wet':"Hey! I already had a shower this morning!",'read':"Can't you see I'm reading?",'splat':"Oh no, look at my beautiful uniform!",'dark':"Hey! Who turned off the lights?",'gull':"Oh, wonderful. That bird is bringing it back.",'chick':"Why is there a chicken in my kitchen?",'good1':"Good work, Chief!",'good2':"Excellent! Well done!",'good3':"That's right! To be honest, I'm surprised.",'good4':"Very nice. Now we're getting somewhere.",'music':"Well, that was fun. Now, back to work!",'bad1':"Hmm. Think about your words, Chief.",'bad2':"Well, that's what you said. But is it what you wanted?",'skip':"Oh, you already did that. Very good!",'cakegone':"Wait a minute. Who ate the cake?",'ready':"The kitchen's ready! Quick, stand up straight. The Admiral is here!"}.items(): a('c_'+k,'c',v)
M=["Sleepy is still asleep, but we need him. Can you get him up, please?",
"Look, there are eggs on the floor! They have to stay cold, you know. Let's find a better place for them.",
"The fridge is still open, and all our food is getting warm!",
"Oh, I'm so hungry! I'd love a nice hot fish for lunch.",
"We finished cooking, but the stove is still on. That's dangerous!",
"The Admiral is going to eat with us today, but look at the plates. They're so dirty!",
"This bread is three weeks old. It's green! Nobody can eat that. Please get rid of it.",
"That heavy box is blocking the door. Let's hide it under the table.",
"Ugh, it smells like fish in here! We really need some fresh air.",
"Who made all these footprints? The Admiral hates a dirty floor!",
"Guess what? It's the Admiral's birthday! His cake is on the shelf. Move it to the table, and please, be careful!"]
for i,t in enumerate(M): a(f'm{i}','c',t)
for k,v in {'hello':"Good morning, everyone! I'm here for the inspection.",'floor':"Hold on. What's this on the floor?",'head':"Captain, why is there something on your head?",'ok':"Hmm. Very clean. Very nice indeed.",'great':"What a perfect kitchen! Well done, everybody. Come on, give me five!",'bad':"Well, this kitchen is, um, interesting. But I like your sailors. Come on, give me five!",'end':"Chief! That's not what I meant!"}.items(): a('a_'+k,'a',v)
a('f_five1','f',"Five what, sir?");a('t_five2','t',"Five eggs, sir! Here you are!")
for k,v in {'give':'give','potato':'the potatoes','captain_to':'to the captain','captain_at':'at the captain','sleepy_to':'to Sleepy','sleepy_at':'at Sleepy','tiny_to':'to Tiny','flash_to':'to Flash'}.items(): a('w_'+k,'n',v)
G2={
'noway':("No way, Chief! I can't do that!","No way, Chief! He's my friend!","Oh no, Chief. That isn't a good idea."),
'cool':("Brr! It's so cold in here!","Brr! It's freezing! Let me out!","Brr. Now I'm really awake."),
'bath':("Ooh, bubbles! I love bubbles!","Hey! The water is cold!","Mmm, what a nice, warm bath."),
'up':("Look at me, Chief! I'm so tall!","Woo-hoo! I can see everything!","It's nice up here. Good night."),
'smelly':("Ugh, it smells terrible in here!","Ugh! What's that smell?","It smells bad, but it's quiet in here."),
'thanks':("For me? Thank you, Chief!","Oh, for me? Thanks, Chief!","For me? That's very kind."),
'pieces':("There! Nice small pieces!","Done! That was fast!","There. Nice and slowly."),
'hooray':("Hooray!","Hooray! We did it!","Hooray.")}
for k,v in G2.items():
  for s,t in zip('tfs',v): a(s+'_'+k,s,t)
a('t_tickle','t',"Hey, stop! That tickles!");a('f_tickle','f',"Hey, stop it! That tickles!")
a('t_awake','t',"But I'm already awake, Chief!");a('f_awake','f',"I'm awake, Chief! I'm always awake!")
a('f_lift','f',"No, no, no! He's too heavy for me!");a('s_lift','s',"He's too heavy, Chief. Ask Tiny.")
a('s_hey','s',"Hey! What did I do?")
for k,v in {'view':"Hmm. What a nice view from up here!",'moved':"Excuse me! I was reading my newspaper!",'cool':"Brr! It's freezing in here! Get me out!",'bath':"I didn't ask for a bath!",'smelly':"Why am I in the bin?",'thanks':"Oh! Thank you, sailor!",'yum':"Mmm, that's delicious! Thank you!",'yuck':"Ugh! What is this?",'chef':"Wow! Fish, onions and potatoes! You're a real chef!"}.items(): a('c_'+k,'c',v)
json.dump(L,open('lines.json','w'))
