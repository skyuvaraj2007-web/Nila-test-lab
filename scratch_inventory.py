import json

with open('d:/nila testlab/category_coverage_results.json') as f:
    cat = json.load(f)

with open('d:/nila testlab/customer_acceptance_results.json') as f:
    acc = json.load(f)

print("=== CATEGORY COVERAGE RESULTS ===")
print("Total records:", len(cat['results']))
cat_pairs = set()
for r in cat['results']:
    pair = (r['category'], r['language'].lower())
    cat_pairs.add(pair)
    print(f"[{r['status']}] {r['category']} x {r['language']} (Title: {r['title']})")

print("\n=== CUSTOMER ACCEPTANCE RESULTS ===")
print("Total records:", len(acc.get('results', [])))
acc_pairs = set()
for r in acc.get('results', []):
    lang = r.get('language') or r.get('lang')
    title = r.get('title') or r.get('question_title')
    status = r.get('status')
    acc_pairs.add((title, lang))
    print(f"[{status}] {lang} - {title}")
