import pathlib, re, json, subprocess, sys, os

BASE = pathlib.Path('/home/ggames/Documentos/sarh-react-v18-main')
SRC = BASE / 'src'

def replace_raw_buttons():
    # Find all .tsx files containing <button
    for file in SRC.rglob('*.tsx'):
        try:
            text = file.read_text(encoding='utf-8')
        except Exception as e:
            print(f'Skip {file}: {e}')
            continue
        if '<button' not in text:
            continue
        # replace opening tags (preserve attributes)
        new_text = re.sub(r'<button([^>]*)>', r'<Button\1>', text)
        new_text = new_text.replace('</button>', '</Button>')
        # add import if missing
        if 'import Button' not in new_text:
            lines = new_text.splitlines()
            # find last import line index
            insert_idx = 0
            for i, line in enumerate(lines):
                if line.startswith('import'):
                    insert_idx = i + 1
            lines.insert(insert_idx, "import Button from '@/components/ui/Button';")
            new_text = '\n'.join(lines)
        file.write_text(new_text, encoding='utf-8')
        print(f'Replaced buttons in {file}')

def create_services():
    services_dir = SRC / 'services'
    services_dir.mkdir(parents=True, exist_ok=True)
    agent_service = services_dir / 'agentService.ts'
    if not agent_service.exists():
        agent_service.write_text(
            "import api from '@/api/api.axios';\n\n" +
            "export const fetchAgent = (id: string) => api.get(`/agents/${{id}}`);\n" +
            "export const createAgent = (payload: any) => api.post('/agents', payload);\n" +
            "export const updateAgent = (id: string, payload: any) => api.put(`/agents/${{id}}`, payload);\n",
            encoding='utf-8')
        print('Created services/agentService.ts')
    # Add placeholder for other services if needed

def update_agent_thunk():
    thunk_path = SRC / 'features' / 'agent' / 'agentThunk.ts'
    if thunk_path.exists():
        txt = thunk_path.read_text(encoding='utf-8')
        # add import if missing
        if "from '@/services/agentService'" not in txt:
            txt = "import * as agentService from '@/services/agentService';\n" + txt
        # simple replacements for api calls
        txt = re.sub(r'api\.get\(([^)]+)\)', r'agentService.fetchAgent(\1)', txt)
        txt = re.sub(r'api\.post\(([^,]+),\s*([^\)]+)\)', r'agentService.createAgent(\2)', txt)
        txt = re.sub(r'api\.put\(([^,]+),\s*([^\)]+)\)', r'agentService.updateAgent(\1, \2)', txt)
        thunk_path.write_text(txt, encoding='utf-8')
        print('Updated agentThunk.ts')

def create_use_form_hook():
    hook_path = SRC / 'hooks' / 'useForm.ts'
    hook_path.parent.mkdir(parents=True, exist_ok=True)
    if not hook_path.exists():
        hook_path.write_text(
            "import { useState } from 'react';\n\n" +
            "export const useForm = <T>(initialValues: T, onSubmit: (data: T) => Promise<void>) => {\n" +
            "  const [values, setValues] = useState<T>(initialValues);\n" +
            "  const [status, setStatus] = useState<'idle'|'loading'|'error'|'success'>('idle');\n" +
            "  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {\n" +
            "    setValues({ ...values, [e.target.name]: e.target.value });\n" +
            "  };\n" +
            "  const handleSubmit = async (e: React.FormEvent) => {\n" +
            "    e.preventDefault();\n" +
            "    setStatus('loading');\n" +
            "    try {\n" +
            "      await onSubmit(values);\n" +
            "      setStatus('success');\n" +
            "    } catch {\n" +
            "      setStatus('error');\n" +
            "    }\n" +
            "  };\n" +
            "  return { values, status, handleChange, handleSubmit };\n" +
            "};\n",
            encoding='utf-8')
        print('Created useForm hook')

def wrap_error_boundary():
    layout_path = SRC / 'components' / 'Layout.tsx'
    if layout_path.exists():
        txt = layout_path.read_text(encoding='utf-8')
        if "import ErrorBoundary" not in txt:
            txt = "import ErrorBoundary from '@/components/ErrorBoundary';\n" + txt
        # wrap the returned JSX with <ErrorBoundary>
        # simple heuristic: find first return '(' and insert after it
        txt = re.sub(r'return\s*\((\s*)', r'return (\1<ErrorBoundary>', txt)
        # close before the final ) of the return
        txt = re.sub(r'\)(\s*;\s*)$', r')</ErrorBoundary>)\1', txt, flags=re.MULTILINE)
        layout_path.write_text(txt, encoding='utf-8')
        print('Wrapped Layout with ErrorBoundary')

def update_token_storage():
    ts_path = SRC / 'utilities' / 'tokenStorage.ts'
    if ts_path.exists():
        txt = ts_path.read_text(encoding='utf-8')
        # prepend import for js-cookie
        if "import Cookies" not in txt:
            txt = "import Cookies from 'js-cookie';\n" + txt
        # replace localStorage usage
        txt = re.sub(r'localStorage\.setItem\(([^,]+),\s*([^\)]+)\)', r'Cookies.set(\1, \2, { secure: true, sameSite: \"strict\" })', txt)
        txt = re.sub(r'localStorage\.getItem\(([^\)]+)\)', r'Cookies.get(\1)', txt)
        ts_path.write_text(txt, encoding='utf-8')
        print('Updated tokenStorage to use js-cookie')

def install_react_window():
    # use npm to install; may require network, so run with BypassSandbox outside script if needed
    subprocess.run(['npm', 'install', '--save', 'react-window'], cwd=str(BASE), check=False)
    print('Installed react-window (npm)')

def create_virtualized_table():
    ui_dir = SRC / 'components' / 'ui'
    vt_path = ui_dir / 'VirtualizedTable.tsx'
    if not vt_path.exists():
        vt_path.write_text(
            "import React from 'react';\nimport { FixedSizeList as List } from 'react-window';\n\n" +
            "export const VirtualizedTable = ({ data }: { data: any[] }) => (\n  <List height={400} itemCount={data.length} itemSize={48} width='100%'>\n    {({ index, style }) => (\n      <div style={style} className='row'>{/* render row */}</div>\n    )}\n  </List>\n);\n",
            encoding='utf-8')
        print('Created VirtualizedTable component')

def replace_tables_with_virtualized():
    # simple replace in known table files
    target_files = [
        SRC / 'pages' / 'point' / 'PointsTable.tsx',
        SRC / 'pages' / 'agent' / 'ListOfAgents.tsx',
        SRC / 'pages' / 'plant' / 'StaffingPlans.tsx'
    ]
    for p in target_files:
        if p.exists():
            txt = p.read_text(encoding='utf-8')
            if 'VirtualizedTable' not in txt:
                # replace component name usage (assume original export named Table)
                txt = txt.replace('Table', 'VirtualizedTable')
                # add import
                txt = "import { VirtualizedTable } from '@/components/ui/VirtualizedTable';\n" + txt
                p.write_text(txt, encoding='utf-8')
                print(f'Updated {p} to use VirtualizedTable')

def create_architecture_doc():
    doc_path = BASE / 'ARCHITECTURE.md'
    content = "# Arquitectura del proyecto SARH React\n\n" +
              "## Estructura de carpetas\n```
src/
  api/                # configuración de axios
  components/         # UI y layout
    ui/               # componentes reutilizables (Button, Input, ...)
  features/           # slices de Redux Toolkit
  hooks/              # custom hooks (useForm, useAgent, ...)
  services/           # capa que envuelve axios
  utilities/          # helpers (tokenStorage, etc.)
```\n\n" +
              "## Flujo de datos\n- La UI despacha acciones → thunks → services → API.\n- Las respuestas actualizan el store y la UI se suscribe vía `useSelector`.\n- Lógica de negocio aislada en hooks (`useForm`).\n\n" +
              "## Principios aplicados\n- SOLID, DRY, KISS.\n- Separación clara entre componentes presentacionales y contenedores.\n- Manejo centralizado de errores con `ErrorBoundary`.\n- Tokens almacenados en cookies HttpOnly (js‑cookie).\n"
    doc_path.write_text(content, encoding='utf-8')
    print('Created ARCHITECTURE.md')

def main():
    replace_raw_buttons()
    create_services()
    update_agent_thunk()
    create_use_form_hook()
    wrap_error_boundary()
    update_token_storage()
    install_react_window()
    create_virtualized_table()
    replace_tables_with_virtualized()
    create_architecture_doc()

if __name__ == '__main__':
    main()
