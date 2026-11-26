import pathlib, re, subprocess, sys

BASE = pathlib.Path('/home/ggames/Documentos/sarh-react-v18-main')
SRC = BASE / 'src'

# 1️⃣ Generate service files for each feature (except agent which already exists)
FEATURES = [
    'plant', 'point', 'position', 'transformation', 'user',
    'organization', 'suborganizational', 'planthistory',
    'plant-report', 'role', 'sidebar'
]

def create_service(feature):
    services_dir = SRC / 'services'
    services_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{feature}Service.ts"
    path = services_dir / filename
    if path.exists():
        return
    content = (
        "import api from '@/api/api.axios';\n\n"
        f"export const fetchAll{feature.title().replace('-', '')} = () => api.get('/{feature}/all');\n"
        f"export const create{feature.title().replace('-', '')} = (payload: any) => api.post('/{feature}', payload);\n"
        f"export const update{feature.title().replace('-', '')} = (id: number, payload: any) => api.put(`/{feature}/${{id}}`, payload);\n"
        f"export const delete{feature.title().replace('-', '')} = (id: number) => api.delete(`/{feature}/${{id}}`);\n"
    )
    path.write_text(content, encoding='utf-8')
    print(f'Created service {filename}')

# 2️⃣ Update all thunks to use their service and abort controller
def update_thunk(thunk_path, service_name):
    txt = thunk_path.read_text(encoding='utf-8')
    # import service
    import_line = f"import * as {service_name} from '@/services/{service_name}';\n"
    if import_line not in txt:
        txt = import_line + txt
    # replace api calls with service calls (simple regex – may miss some edge cases)
    txt = re.sub(r'axiosWithAuth\.get\(([^)]+)\)', rf'{service_name}.fetchAll{service_name.title()}()', txt)
    txt = re.sub(r'axiosWithAuth\.post\(([^,]+),\s*([^\)]+)\)', rf'{service_name}.create{service_name.title()}(\2)', txt)
    txt = re.sub(r'axiosWithAuth\.put\(([^,]+),\s*([^\)]+)\)', rf'{service_name}.update{service_name.title()}(\1, \2)', txt)
    txt = re.sub(r'axiosWithAuth\.delete\(([^)]+)\)', rf'{service_name}.delete{service_name.title()}(\1)', txt)
    # add abort controller pattern for async thunks (basic insertion at start of async function body)
    def insert_abort(match):
        body = match.group(2)
        abort_code = "\n    const controller = new AbortController();\n    const signal = controller.signal;\n    // Pass `signal` to axios calls if supported\n"
        return f"{match.group(1)}{{{abort_code}{body} }"
    txt = re.sub(r'(async\s*\([^)]*\)\s*=>\s*)\{', insert_abort, txt)
    thunk_path.write_text(txt, encoding='utf-8')
    print(f'Updated thunk {thunk_path.relative_to(BASE)}')

# 3️⃣ Apply memo to component files (wrap default export with React.memo)
def memoize_component(file_path):
    txt = file_path.read_text(encoding='utf-8')
    # Find default export (export default ComponentName;)
    m = re.search(r'export\s+default\s+(\w+);', txt)
    if not m:
        return
    comp_name = m.group(1)
    # Insert import React if missing
    if 'import React' not in txt:
        txt = 'import React from \'react\';\n' + txt
    # Replace export default with memoized version
    txt = re.sub(rf'export\s+default\s+{comp_name};', f'export default React.memo({comp_name});', txt)
    file_path.write_text(txt, encoding='utf-8')
    print(f'Memoized {file_path.relative_to(BASE)}')

def main():
    # 1️⃣ services
    for f in FEATURES:
        create_service(f)
    # 2️⃣ thunks update
    for thunk_path in SRC.rglob('*Thunk.ts'):
        # infer feature name from folder hierarchy
        parts = thunk_path.relative_to(SRC).parts
        if len(parts) < 2:
            continue
        feature = parts[0]
        service_name = f"{feature}Service"
        update_thunk(thunk_path, service_name)
    # 3️⃣ memoize components (pages and UI components)
    for comp_path in SRC.rglob('*.tsx'):
        # skip service, hook, test files
        if any(comp_path.match(p) for p in ['*Service.ts', '*hook.ts', '*test.tsx']):
            continue
        # only memoize if file contains a functional component with default export
        if re.search(r'export\s+default\s+\w+;', comp_path.read_text(encoding='utf-8')):
            memoize_component(comp_path)

if __name__ == '__main__':
    main()
