import json,collections
from pos import pos
rows=json.load(open('rows.json'))
NAMES={'barcelona':'Barcelona','real-madrid':'Real Madrid','cska-moscow':'CSKA Moscú','maccabi-tel-aviv':'Maccabi Tel Aviv','olympiakos':'Olympiacos','panathinaikos':'Panathinaikos','ulker-fenerbahce':'Fenerbahçe','anadolu-efes':'Anadolu Efes','vitoria':'Baskonia','milano':'Olimpia Milano','virtus-bologna':'Virtus Bolonia','fortitudo-bologna':'Fortitudo Bolonia','red-star':'Estrella Roja','unicaja-malaga':'Unicaja','valencia':'Valencia Basket','zalgiris':'Žalgiris','vilnius':'Lietuvos Rytas','bayern-muenchen':'Bayern Múnich','alba-berlin':'ALBA Berlín','brose-baskets':'Brose Bamberg','siena':'Montepaschi Siena','treviso':'Benetton Treviso','prokom':'Prokom Sopot','villeurbanne':'ASVEL','monaco':'Mónaco','triumph-moscow':'Zenit San Petersburgo','unics-kazan':'UNICS Kazán','khimki':'Khimki','kuban':'Lokomotiv Kuban','cibona-zagreb':'Cibona','olimpija-ljubljana':'Olimpija Liubliana','paris-basket':'Paris Basketball','pau-orthez':'Pau-Orthez','joventut':'Joventut','estudiantes':'Estudiantes','bilbao':'Bilbao Basket','gran-canaria':'Gran Canaria','galatasaray':'Galatasaray','darussafaka':'Darüşşafaka','besiktas':'Beşiktaş','aris':'Aris','aek-athens':'AEK','st-petersburg':'Spartak San Petersburgo','dynamo-moscow':'Dinamo Moscú','perm':'Ural Great Perm','novgorod':'Nizhny Novgorod','london-towers':'London Towers','frankfurt':'Skyliners Frankfurt','koln':'Colonia','wroclaw':'Śląsk Wrocław','zielona-gora':'Zielona Góra','hapoel-tel-aviv':'Hapoel Tel Aviv','hapoel-jerusalem':'Hapoel Jerusalén','strasbourg':'Estrasburgo','partizan':'Partizan','buducnost':'Budućnost'}
by=collections.defaultdict(lambda:collections.Counter())
for r in rows: by[r['tslug']][r['tname']]+=1
out=[];teams=collections.defaultdict(list)
for r in rows:
    if r['y']>2026: continue
    teams[(r['y'],r['tslug'])].append(r)
for (y,s),ps in sorted(teams.items()):
    p=[]
    for r in sorted(ps,key=lambda r:-r['mp']):
        g=r['g'] or 1
        val=(r['pts']+r['trb']+r['ast']+r['stl']+r['blk']-(r['fga']-r['fg'])-(r['fta']-r['ft'])-r['tov'])/g
        p.append([r['name'],pos(r['pid']),int(r['g']),round(r['mp']/g,1),round(r['pts']/g,1),round(r['trb']/g,1),round(r['ast']/g,1),round(val,1)])
    out.append({'y':f"{y-1}-{str(y)[2:]}",'s':s,'t':NAMES.get(s) or by[s].most_common(1)[0][0],'p':p})
with open('/home/user/euroliga/data.json','w') as f:
    f.write('[\n'+',\n'.join(json.dumps(o,ensure_ascii=False,separators=(',',':')) for o in out)+'\n]\n')
print(len(out),'team-seasons', sum(len(o['p']) for o in out),'players')
