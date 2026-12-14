import re,json,glob,collections,html
rows=[]
for y in range(2001,2028):
    s=open(f't{y}.html',encoding='utf-8').read()
    t=s[s.find('<table'):s.find('</table>')]
    for r in re.findall(r'<tr[^>]*>(.*?)</tr>',t,re.S):
        cells=dict(re.findall(r'data-stat="([^"]+)"\s*>(.*?)</t[hd]>',r,re.S))
        if 'player' not in cells or 'team_name' not in cells: continue
        pm=re.search(r"href='/international/players/([^']+)\.html'>([^<]+)",cells['player'])
        tm=re.search(r"href='/international/teams/([^/]+)/\d+\.html'>([^<]+)",cells['team_name'])
        if not pm: continue
        num=lambda k: float(re.sub('<[^>]+>','',cells.get(k,'')) or 0)
        rows.append(dict(y=y,pid=pm.group(1),name=html.unescape(pm.group(2)),tslug=tm.group(1) if tm else None,tname=html.unescape(tm.group(2) if tm else re.sub('<[^>]+>','',cells['team_name'])),**{k:num(k) for k in 'g mp fg fga fg3a ft fta trb ast stl blk tov pf pts'.split()}))
json.dump(rows,open('../rows.json','w'))
print(len(rows))
c=collections.Counter((r['y']) for r in rows);print(sorted(c.items()))
print(collections.Counter(r['tslug'] is None for r in rows))
names=collections.defaultdict(set)
for r in rows: names[r['tslug']].add(r['tname'])
for k,v in sorted(names.items(),key=lambda x:str(x[0])): print(k,'|',' / '.join(sorted(v))[:150])
