"""Reproduce the offline selection from a pinned mirror of the CC0 Lichess database."""
import json, pathlib, urllib.request, tempfile, random
rev = '4cb922adc79686903900a8a797fc67c098c6745c'
url = f'https://raw.githubusercontent.com/squarerb/lichess-puzzle-explorer/{rev}/frontend/src/data/puzzles/'
cache = pathlib.Path(tempfile.gettempdir()) / 'bank'
cache.mkdir(exist_ok=True)
bank = {}
for name in 'fork pin skewer hangingPiece mateIn1 backRankMate defensiveMove advancedPawn opening endgame discoveredAttack kingsideAttack mate middlegame capturingDefender advantage'.split():
    path = cache / (name+'.json')
    if not path.exists():
        urllib.request.urlretrieve(url+path.name, path)
    for p in json.loads(path.read_text()):
        bank[p['id']] = p
pool = list(bank.values())
random.Random(42).shuffle(pool)
groups = 'skewer pin mateIn1 backRankMate hangingPiece fork discoveredAttack defensiveMove advancedPawn opening endgame mateIn2 kingsideAttack capturingDefender middlegame'.split()
taken, result = set(), []
for lo,hi in [(0,900),(900,1250),(1250,1600),(1600,1950),(1950,4000)]:
    choices = {g:[p for p in pool if lo<=p['rating']<hi and g in p['themes']] for g in groups}
    n = len(result)
    while len(result)<n+720:
        assert any(choices.values())
        for group,q in choices.items():
            while q:
                p = q.pop()
                if p['id'] in taken: continue
                taken.add(p['id'])
                result.append(dict(id=p['id'],fen=p['fen'],moves=p['moves'],rating=p['rating'],themes=p['themes'],group=group))
                break
            if len(result)==n+720: break
pathlib.Path('src/puzzles.json').write_text('[\n'+',\n'.join(json.dumps(p,separators=(',',':')) for p in result)+'\n]\n')
