import json,collections
rows=json.load(open('rows.json'))
car=collections.defaultdict(lambda:collections.Counter())
for r in rows:
    c=car[r['pid']]
    for k in 'mp trb ast blk fga fg3a stl'.split(): c[k]+=r[k]
def pos(pid):
    c=car[pid];m=c['mp'] or 1
    a=c['ast']/m*36; rb=c['trb']/m*36; bk=c['blk']/m*36; t3=c['fg3a']/(c['fga'] or 1)
    if a>=4.0 and rb>=6: return 'E A'
    if a>=5.5 and rb<6: return 'B'
    if a>=4.0 and rb<6: return 'B E'
    if rb>=8.5 or bk>=1.3: return 'P' if t3<0.12 else 'AP P'
    if rb>=7.0: return 'AP' if t3>=0.12 else 'AP P'
    if rb>=6.3 and t3<0.1: return 'AP P'
    if rb>=5.5: return 'A AP'
    if a>=2.8: return 'E A' if rb>=4.5 else 'E B'
    return 'A E' if rb>=4.3 else 'E'
if __name__=='__main__':
    names={r['name']:r['pid'] for r in rows}
    for n in ['Vassilis Spanoulis','Walter Tavares','Juan Carlos Navarro','Georgios Printezis','Kostas Papanikolaou','Dimitris Diamantidis','Sergio Llull','Felipe Reyes','Nikola Mirotić','Nando De Colo','Luka Dončić','Kyle Hines','Rudy Fernández','Mike James','Jan Veselý','Šarūnas Jasikevičius','Andrés Nocioni','Facundo Campazzo','Ekpe Udoh','Bogdan Bogdanović','Luigi Datome','Sasha Vezenkov','Nikola Milutinov','Kostas Sloukas','Theo Papaloukas']:
        pid=names.get(n) or next((v for k,v in names.items() if k.lower().startswith(n.split()[0].lower()[:4]) and n.split()[-1][:4].lower() in k.lower()),None)
        print(n,'->',pid and pos(pid))
