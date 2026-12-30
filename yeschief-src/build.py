R=lambda f:open(f).read()
h=R('page.html')
for k,f in [('VOICE','voice.json'),('LIB','lib.min.js'),('WORLD','world.js'),('GAME','game.js')]:
    s=R(f).replace('</script','<\\/script'); h=h.replace('/*%s*/'%k,s)
import os;os.makedirs('dist',exist_ok=True);open('dist/index.html','w').write(h);print(len(h)/1e6)
