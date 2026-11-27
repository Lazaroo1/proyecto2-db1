import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './App.css'

const API_BASE = 'http://localhost:3000'
const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

const emptyClientForm = {
  id: '',
  nombre: '',
  apellido: '',
  email: '',
  telefono: '',
}

const emptyProductForm = {
  id: '',
  nombre: '',
  precio: '',
  stock: '',
  idCategoria: '',
  idProveedor: '',
}

const initialSaleForm = {
  clientId: '',
  employeeId: '',
  productId: '',
  quantity: 1,
}

const initialLoginForm = {
  username: '',
  password: '',
}

const DEMO_PASSWORD = 'tienda2026'

const ROLE_TONES = {
  rol_admin: 'blue',
  rol_ventas: 'pink',
  rol_inventario: 'amber',
  rol_cajero: 'mint',
  rol_reportes: 'violet',
}

const DEMO_USERS = [
  { username: 'admin', role: 'rol_admin', description: 'Administrador general' },
  { username: 'ventas', role: 'rol_ventas', description: 'Supervisor de ventas' },
  { username: 'inventario', role: 'rol_inventario', description: 'Coordinación de inventario' },
  { username: 'cajero', role: 'rol_cajero', description: 'Cajero de prueba' },
  { username: 'reportes', role: 'rol_reportes', description: 'Analista de reportes' },
]

const VIEWS = [
  {
    id: 'resumen',
    label: 'Resumen',
    icon: 'chart',
    tone: 'blue',
    roles: ['rol_admin', 'rol_reportes', 'rol_ventas'],
    title: 'Reporte ejecutivo',
    description: 'Métricas tomadas directamente de la base de datos. Puedes exportarlas a PDF.',
  },
  {
    id: 'clientes',
    label: 'Clientes',
    icon: 'users',
    tone: 'pink',
    roles: ['rol_admin', 'rol_ventas'],
    title: 'Gestión de clientes',
    description: 'Crea, edita y elimina clientes. Las validaciones y los errores de la base aparecen aquí mismo.',
  },
  {
    id: 'productos',
    label: 'Productos',
    icon: 'box',
    tone: 'amber',
    roles: ['rol_admin', 'rol_inventario'],
    title: 'Gestión de productos',
    description: 'Precio, stock, categoría y proveedor de cada producto del inventario.',
  },
  {
    id: 'venta',
    label: 'Registrar venta',
    icon: 'cart',
    tone: 'mint',
    roles: ['rol_admin', 'rol_ventas', 'rol_cajero'],
    title: 'Registrar una venta',
    description: (
      <>
        Inserta en <code>venta</code> y <code>detalle_venta</code> y descuenta stock en{' '}
        <code>producto</code> dentro de una transacción. Si algo falla, se hace <code>ROLLBACK</code>.
      </>
    ),
  },
  {
    id: 'sql',
    label: 'Consultas SQL',
    icon: 'db',
    tone: 'violet',
    roles: null,
    title: 'Consultas SQL',
    description: 'Las 8 consultas que corren en vivo contra PostgreSQL: JOIN, subconsultas, GROUP BY con HAVING, CTE y vista.',
  },
]

const QUERY_TONES = {
  JOIN: 'blue',
  SUBQUERY: 'amber',
  'GROUP BY + HAVING': 'mint',
  CTE: 'pink',
  VIEW: 'violet',
}

const PALETTE = ['blue', 'mint', 'amber', 'pink', 'violet', 'cyan', 'lime', 'coral']

const ICONS = {
  chart: <path d="M3 13.5V8M8 13.5V2.5M13 13.5V6" />,
  users: (
    <>
      <circle cx="6" cy="5.5" r="2.5" />
      <path d="M1.5 13.5c.6-2.3 2.3-3.5 4.5-3.5s3.9 1.2 4.5 3.5M11 3.2a2.4 2.4 0 0 1 0 4.6M12.6 10.3c1 .5 1.6 1.6 1.9 3.2" />
    </>
  ),
  box: <path d="M2.5 5 8 2l5.5 3v6L8 14l-5.5-3zM2.5 5 8 8l5.5-3M8 8v6" />,
  cart: (
    <>
      <path d="M1.5 2.5h2l1.6 7.5h7.4l1.5-5.5H4.3" />
      <circle cx="6.5" cy="13" r="1" />
      <circle cx="11.5" cy="13" r="1" />
    </>
  ),
  db: (
    <>
      <ellipse cx="8" cy="3.5" rx="5.5" ry="2" />
      <path d="M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-9M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" />
    </>
  ),
  refresh: <path d="M13.5 8A5.5 5.5 0 1 1 11.8 4M12.2 1.5v3h-3" />,
  logout: <path d="M6 2.5H3.5v11H6M10 5l3 3-3 3M13 8H6" />,
  download: <path d="M8 2v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11" />,
  edit: <path d="M10.5 2.5l3 3-8 8h-3v-3z" />,
  trash: <path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4" />,
  minus: <path d="M3.5 8h9" />,
  plus: <path d="M3.5 8h9M8 3.5v9" />,
  check: <path d="M3 8.5l3 3 7-7" />,
  alert: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 5v3.5M8 11h.01" />
    </>
  ),
}

function Icon({ name, size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  )
}

function formatCurrency(value) {
  const number = Number(value)
  if (Number.isNaN(number)) {
    return value
  }

  return USD_FORMATTER.format(number)
}

function formatInteger(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-US')
}

function formatCellValue(columnKey, value) {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  const currencyColumns = ['precio', 'subtotal', 'total', 'ingresos', 'promedio', 'total_mes']

  if (currencyColumns.some((token) => columnKey.includes(token))) {
    return formatCurrency(value)
  }

  return value
}

function isNumericValue(value) {
  return typeof value === 'number' || (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value))
}

function isDateValue(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}(-\d{2})?$/.test(value)
}

function toneFor(text) {
  let hash = 0
  for (const character of String(text ?? '')) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return PALETTE[hash % PALETTE.length]
}

function initials(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function stockTone(stock) {
  if (stock < 10) return 'coral'
  if (stock < 20) return 'amber'
  return 'mint'
}

async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(payload.error || 'La solicitud no se pudo completar.')
    error.status = response.status
    throw error
  }

  return payload
}

function AnimatedNumber({ value, format = formatInteger }) {
  const target = Number(value) || 0
  const [display, setDisplay] = useState(0)
  const currentRef = useRef(0)

  useEffect(() => {
    const from = currentRef.current
    const start = performance.now()
    const duration = 950
    let frame = 0

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      currentRef.current = from + (target - from) * eased
      setDisplay(currentRef.current)
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target])

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  return <>{format(reduceMotion ? target : display)}</>
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i className="tone-blue" />
      <i className="tone-pink" />
      <i className="tone-amber" />
      <i className="tone-mint" />
    </span>
  )
}

function Banner({ type, children }) {
  return (
    <div className={`banner ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={type === 'error' ? 'alert' : 'check'} />
      <span>{children}</span>
    </div>
  )
}

function Avatar({ name, small = false }) {
  return (
    <span className={`avatar tone-${toneFor(name)}${small ? ' sm' : ''}`} aria-hidden="true">
      {initials(name)}
    </span>
  )
}

function Skeleton() {
  return (
    <div className="skeleton-grid" aria-label="Cargando datos">
      <div className="skeleton tall" />
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton wide" />
    </div>
  )
}

function DataTable({ columns, rows }) {
  if (!rows.length) {
    return <p className="empty-state">No hay datos para mostrar en esta consulta.</p>
  }

  const numericColumns = new Set(
    columns.filter((column) => isNumericValue(rows[0][column.key])).map((column) => column.key)
  )

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th className={numericColumns.has(column.key) ? 'num' : undefined} key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${row[columns[0].key] ?? 'row'}-${index}`} style={{ '--r': Math.min(index, 14) }}>
              {columns.map((column) => (
                <td
                  className={
                    numericColumns.has(column.key)
                      ? 'num'
                      : isDateValue(row[column.key])
                        ? 'mono nowrap'
                        : undefined
                  }
                  key={column.key}
                >
                  {formatCellValue(column.key, row[column.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function App() {
  const [authStatus, setAuthStatus] = useState('checking')
  const [user, setUser] = useState(null)
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [loginFeedback, setLoginFeedback] = useState(null)
  const [loggingIn, setLoggingIn] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [downloadingPdf, setDownloadingPdf] = useState(false)

  const [sections, setSections] = useState([])
  const [generatedAt, setGeneratedAt] = useState('')
  const [report, setReport] = useState({
    metrics: null,
    topCategories: [],
    recentSales: [],
  })
  const [options, setOptions] = useState({
    clients: [],
    employees: [],
    products: [],
    categories: [],
    providers: [],
  })
  const [clients, setClients] = useState([])
  const [products, setProducts] = useState([])
  const [saleForm, setSaleForm] = useState(initialSaleForm)
  const [clientForm, setClientForm] = useState(emptyClientForm)
  const [productForm, setProductForm] = useState(emptyProductForm)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submittingSale, setSubmittingSale] = useState(false)
  const [savingClient, setSavingClient] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)
  const [saleFeedback, setSaleFeedback] = useState(null)
  const [clientFeedback, setClientFeedback] = useState(null)
  const [productFeedback, setProductFeedback] = useState(null)

  const [view, setView] = useState(null)
  const [sqlFilter, setSqlFilter] = useState(null)
  const [txState, setTxState] = useState('idle')
  const navRef = useRef(null)
  const indicatorRef = useRef(null)

  const can = (allowedRoles) => allowedRoles.includes(user?.rol)

  async function loadAppData(showLoader = true) {
    if (showLoader) {
      setLoading(true)
    }

    try {
      setError('')

      const [dashboardData, optionsData, clientsData, productsData, reportData] = await Promise.all([
        fetchJson('/api/dashboard'),
        fetchJson('/api/options'),
        fetchJson('/api/clients'),
        fetchJson('/api/products'),
        fetchJson('/api/reports/overview'),
      ])

      setSections(dashboardData.sections ?? [])
      setGeneratedAt(dashboardData.generatedAt ?? '')
      setOptions(optionsData)
      setClients(clientsData)
      setProducts(productsData)
      setReport(reportData)
    } catch (loadError) {
      if (loadError.status === 401) {
        setAuthStatus('unauthenticated')
        setUser(null)
        setLoginFeedback({
          type: 'error',
          message: 'Tu sesion expiro. Vuelve a iniciar sesion.',
        })
      } else {
        setError(loadError.message)
      }
    } finally {
      setLoading(false)
    }
  }

  async function bootstrapSession() {
    setAuthStatus('checking')

    try {
      const payload = await fetchJson('/api/auth/me', {
        headers: {},
      })
      setUser(payload.user)
      setAuthStatus('authenticated')
      await loadAppData()
    } catch (sessionError) {
      if (sessionError.status === 401) {
        setAuthStatus('unauthenticated')
        setUser(null)
        setLoading(false)
      } else {
        setAuthStatus('unauthenticated')
        setError(sessionError.message)
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    bootstrapSession()
  }, [])

  useEffect(() => {
    if (!options.clients.length || !options.employees.length || !options.products.length) {
      return
    }

    setSaleForm((currentForm) => ({
      clientId:
        options.clients.some((client) => String(client.id_cliente) === String(currentForm.clientId))
          ? currentForm.clientId
          : String(options.clients[0].id_cliente),
      employeeId:
        options.employees.some(
          (employee) => String(employee.id_empleado) === String(currentForm.employeeId)
        )
          ? currentForm.employeeId
          : String(options.employees[0].id_empleado),
      productId:
        options.products.some((product) => String(product.id_producto) === String(currentForm.productId))
          ? currentForm.productId
          : String(options.products[0].id_producto),
      quantity: currentForm.quantity || 1,
    }))
  }, [options.clients, options.employees, options.products])

  useEffect(() => {
    if (!options.categories.length || !options.providers.length) {
      return
    }

    setProductForm((currentForm) => ({
      ...currentForm,
      idCategoria:
        currentForm.idCategoria ||
        String(options.categories[0].id_categoria),
      idProveedor:
        currentForm.idProveedor ||
        String(options.providers[0].id_proveedor),
    }))
  }, [options.categories, options.providers])

  function resetClientForm() {
    setClientForm(emptyClientForm)
  }

  function resetProductForm() {
    setProductForm({
      ...emptyProductForm,
      idCategoria: options.categories[0] ? String(options.categories[0].id_categoria) : '',
      idProveedor: options.providers[0] ? String(options.providers[0].id_proveedor) : '',
    })
  }

  function handleLoginFieldChange(event) {
    const { name, value } = event.target
    setLoginForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  function handleClientFieldChange(event) {
    const { name, value } = event.target
    setClientForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  function handleProductFieldChange(event) {
    const { name, value } = event.target
    setProductForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }))
  }

  function handleSaleFieldChange(event) {
    const { name, value } = event.target
    setSaleForm((currentForm) => ({
      ...currentForm,
      [name]: name === 'quantity' ? Number(value) : value,
    }))
  }

  async function handleLoginSubmit(event) {
    event.preventDefault()
    setLoggingIn(true)
    setLoginFeedback(null)

    if (!loginForm.username.trim() || !loginForm.password.trim()) {
      setLoginFeedback({
        type: 'error',
        message: 'Debes ingresar usuario y contraseña.',
      })
      setLoggingIn(false)
      return
    }

    try {
      const payload = await fetchJson('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      })

      setUser(payload.user)
      setAuthStatus('authenticated')
      setLoginForm(initialLoginForm)
      setLoginFeedback({
        type: 'success',
        message: `Bienvenido, ${payload.user.nombreMostrar}.`,
      })
      await loadAppData()
    } catch (loginError) {
      setLoginFeedback({
        type: 'error',
        message: loginError.message,
      })
      setAuthStatus('unauthenticated')
    } finally {
      setLoggingIn(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)

    try {
      await fetchJson('/api/auth/logout', {
        method: 'POST',
        headers: {},
      })
    } catch (logoutError) {
      console.error(logoutError)
    } finally {
      setLoggingOut(false)
      setAuthStatus('unauthenticated')
      setUser(null)
      setSections([])
      setReport({ metrics: null, topCategories: [], recentSales: [] })
      setClients([])
      setProducts([])
      setView(null)
      setSqlFilter(null)
      setTxState('idle')
    }
  }

  async function handleExportPdf() {
    setDownloadingPdf(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE}/api/reports/overview/pdf`, {
        method: 'GET',
        credentials: 'include',
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        const error = new Error(payload.error || 'No se pudo exportar el PDF.')
        error.status = response.status
        throw error
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'reporte-ejecutivo-tienda.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (pdfError) {
      if (pdfError.status === 401) {
        setAuthStatus('unauthenticated')
        setUser(null)
      } else {
        setError(pdfError.message)
      }
    } finally {
      setDownloadingPdf(false)
    }
  }

  async function handleSubmitSale(event) {
    event.preventDefault()
    setSubmittingSale(true)
    setSaleFeedback(null)
    setTxState('running')

    try {
      const payload = await fetchJson('/api/transactions/sales', {
        method: 'POST',
        body: JSON.stringify({
          clientId: Number(saleForm.clientId),
          employeeId: Number(saleForm.employeeId),
          productId: Number(saleForm.productId),
          quantity: Number(saleForm.quantity),
        }),
      })

      setSaleFeedback({
        type: 'success',
        message: `Venta #${payload.saleId} registrada. Stock restante: ${payload.stockRestante}.`,
      })
      setTxState('commit')

      await loadAppData(false)
    } catch (submitError) {
      setTxState('rollback')
      setSaleFeedback({
        type: 'error',
        message: submitError.message,
      })
    } finally {
      setSubmittingSale(false)
    }
  }

  async function handleSubmitClient(event) {
    event.preventDefault()
    setSavingClient(true)
    setClientFeedback(null)

    if (!clientForm.nombre.trim()) {
      setClientFeedback({ type: 'error', message: 'Debes ingresar el nombre del cliente.' })
      setSavingClient(false)
      return
    }

    if (!clientForm.apellido.trim()) {
      setClientFeedback({ type: 'error', message: 'Debes ingresar el apellido del cliente.' })
      setSavingClient(false)
      return
    }

    if (!clientForm.email.trim()) {
      setClientFeedback({ type: 'error', message: 'Debes ingresar el correo del cliente.' })
      setSavingClient(false)
      return
    }

    try {
      const isEditing = Boolean(clientForm.id)
      const payload = await fetchJson(
        isEditing ? `/api/clients/${clientForm.id}` : '/api/clients',
        {
          method: isEditing ? 'PUT' : 'POST',
          body: JSON.stringify({
            nombre: clientForm.nombre,
            apellido: clientForm.apellido,
            email: clientForm.email,
            telefono: clientForm.telefono,
          }),
        }
      )

      setClientFeedback({
        type: 'success',
        message: payload.message,
      })
      resetClientForm()
      await loadAppData(false)
    } catch (submitError) {
      setClientFeedback({
        type: 'error',
        message: submitError.message,
      })
    } finally {
      setSavingClient(false)
    }
  }

  async function handleSubmitProduct(event) {
    event.preventDefault()
    setSavingProduct(true)
    setProductFeedback(null)

    if (!productForm.nombre.trim()) {
      setProductFeedback({ type: 'error', message: 'Debes ingresar el nombre del producto.' })
      setSavingProduct(false)
      return
    }

    if (!productForm.precio || Number(productForm.precio) <= 0) {
      setProductFeedback({ type: 'error', message: 'El precio debe ser mayor a cero.' })
      setSavingProduct(false)
      return
    }

    if (productForm.stock === '' || Number(productForm.stock) < 0) {
      setProductFeedback({
        type: 'error',
        message: 'El stock debe ser un entero mayor o igual a cero.',
      })
      setSavingProduct(false)
      return
    }

    try {
      const isEditing = Boolean(productForm.id)
      const payload = await fetchJson(
        isEditing ? `/api/products/${productForm.id}` : '/api/products',
        {
          method: isEditing ? 'PUT' : 'POST',
          body: JSON.stringify({
            nombre: productForm.nombre,
            precio: Number(productForm.precio),
            stock: Number(productForm.stock),
            idCategoria: Number(productForm.idCategoria),
            idProveedor: Number(productForm.idProveedor),
          }),
        }
      )

      setProductFeedback({
        type: 'success',
        message: payload.message,
      })
      resetProductForm()
      await loadAppData(false)
    } catch (submitError) {
      setProductFeedback({
        type: 'error',
        message: submitError.message,
      })
    } finally {
      setSavingProduct(false)
    }
  }

  function startEditingClient(client) {
    setClientFeedback(null)
    setClientForm({
      id: String(client.id_cliente),
      nombre: client.nombre,
      apellido: client.apellido ?? '',
      email: client.email ?? '',
      telefono: client.telefono ?? '',
    })
  }

  function startEditingProduct(product) {
    setProductFeedback(null)
    setProductForm({
      id: String(product.id_producto),
      nombre: product.nombre,
      precio: String(product.precio),
      stock: String(product.stock),
      idCategoria: String(product.idCategoria),
      idProveedor: String(product.idProveedor),
    })
  }

  async function handleDeleteClient(client) {
    const confirmed = window.confirm(`Eliminar a ${client.nombre} ${client.apellido}?`)
    if (!confirmed) {
      return
    }

    setClientFeedback(null)

    try {
      const payload = await fetchJson(`/api/clients/${client.id_cliente}`, {
        method: 'DELETE',
        headers: {},
      })

      setClientFeedback({ type: 'success', message: payload.message })
      if (String(client.id_cliente) === clientForm.id) {
        resetClientForm()
      }
      await loadAppData(false)
    } catch (deleteError) {
      setClientFeedback({ type: 'error', message: deleteError.message })
    }
  }

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(`Eliminar el producto ${product.nombre}?`)
    if (!confirmed) {
      return
    }

    setProductFeedback(null)

    try {
      const payload = await fetchJson(`/api/products/${product.id_producto}`, {
        method: 'DELETE',
        headers: {},
      })

      setProductFeedback({ type: 'success', message: payload.message })
      if (String(product.id_producto) === productForm.id) {
        resetProductForm()
      }
      await loadAppData(false)
    } catch (deleteError) {
      setProductFeedback({ type: 'error', message: deleteError.message })
    }
  }

  function changeView(id) {
    setView(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function adjustQuantity(delta) {
    setSaleForm((currentForm) => ({
      ...currentForm,
      quantity: Math.max(1, (Number(currentForm.quantity) || 0) + delta),
    }))
  }

  const visibleViews = VIEWS.filter((item) => !item.roles || can(item.roles))
  const activeView = visibleViews.some((item) => item.id === view) ? view : visibleViews[0]?.id
  const currentView = VIEWS.find((item) => item.id === activeView) ?? VIEWS[VIEWS.length - 1]

  useLayoutEffect(() => {
    const nav = navRef.current
    const indicator = indicatorRef.current
    if (!nav || !indicator) {
      return undefined
    }

    const place = () => {
      const activeItem = nav.querySelector('.nav-item.is-active')
      if (!activeItem) {
        return
      }
      indicator.style.transform = `translateY(${activeItem.offsetTop}px)`
      indicator.style.height = `${activeItem.offsetHeight}px`
      requestAnimationFrame(() => {
        indicator.dataset.ready = 'true'
      })
    }

    place()
    window.addEventListener('resize', place)
    document.fonts?.ready.then(place)
    return () => window.removeEventListener('resize', place)
  }, [activeView, authStatus, visibleViews.length])

  const selectedProduct = options.products.find(
    (product) => String(product.id_producto) === String(saleForm.productId)
  )
  const saleQuantity = Number(saleForm.quantity) || 0
  const saleTotal = selectedProduct ? Number(selectedProduct.precio) * saleQuantity : 0
  const exceedsStock = selectedProduct ? saleQuantity > Number(selectedProduct.stock) : false

  const stockTotals = [...products.reduce((totals, product) => {
    totals.set(product.categoria, (totals.get(product.categoria) || 0) + Number(product.stock))
    return totals
  }, new Map())].sort((a, b) => b[1] - a[1])
  const totalStock = stockTotals.reduce((sum, [, units]) => sum + units, 0) || 1

  // Colores por categoria: cada grafico usa colores distintos entre si y una categoria
  // que aparece en ambos graficos conserva el mismo color.
  const topCategoryTones = new Map(
    (report.topCategories ?? []).map((item, index) => [item.categoria, PALETTE[index % PALETTE.length]])
  )
  const topTonesInUse = new Set(topCategoryTones.values())
  const stackTonesInUse = new Set()
  const stockSlices = stockTotals.slice(0, 5).map(([name, units]) => {
    let tone = topCategoryTones.get(name)
    if (!tone || stackTonesInUse.has(tone)) {
      tone =
        PALETTE.find((candidate) => !stackTonesInUse.has(candidate) && !topTonesInUse.has(candidate)) ??
        PALETTE.find((candidate) => !stackTonesInUse.has(candidate))
    }
    stackTonesInUse.add(tone)
    return { name, units, tone }
  })
  const otherUnits = stockTotals.slice(5).reduce((sum, [, units]) => sum + units, 0)
  if (otherUnits > 0) {
    stockSlices.push({ name: 'Otras', units: otherUnits, tone: 'other' })
  }

  const categoryTones = new Map([
    ...options.categories.map((category, index) => [category.nombre, PALETTE[index % PALETTE.length]]),
    ...topCategoryTones,
    ...stockSlices.map((slice) => [slice.name, slice.tone]),
  ])
  const categoryTone = (name) => categoryTones.get(name) ?? toneFor(name)

  const categoryCount = sections.reduce((accumulator, section) => {
    accumulator[section.category] = (accumulator[section.category] || 0) + 1
    return accumulator
  }, {})
  const visibleSections = sqlFilter
    ? sections.filter((section) => section.category === sqlFilter)
    : sections

  const recentChronological = [...(report.recentSales ?? [])].reverse()
  const maxRecentSale = Math.max(1, ...recentChronological.map((sale) => Number(sale.total_venta)))
  const maxCategoryRevenue = Math.max(1, ...(report.topCategories ?? []).map((item) => Number(item.ingresos)))

  const maxProductStock = Math.max(1, ...products.map((product) => Number(product.stock)))

  const navCounts = {
    clientes: clients.length,
    productos: products.length,
    sql: sections.length,
  }

  const currentMonth = new Date().toLocaleDateString('es-GT', { month: 'long', year: 'numeric' })
  const transactionSteps = [
    'BEGIN',
    'INSERT INTO venta',
    'INSERT INTO detalle_venta',
    'UPDATE producto SET stock',
    txState === 'rollback' ? 'ROLLBACK' : 'COMMIT',
  ]

  if (authStatus === 'checking') {
    return (
      <div className="boot">
        <BrandMark />
        <p>Verificando sesión…</p>
      </div>
    )
  }

  if (authStatus === 'unauthenticated') {
    return (
      <div className="auth tone-blue">
        <div className="auth-card">
          <section className="auth-side">
            <div className="brand">
              <BrandMark />
              <div>
                <b>OmniMarket</b>
                <small>Proyecto 3 · DB1</small>
                <small>Lázaro Díaz · 24713</small>
              </div>
            </div>

            <div className="auth-copy">
              <h1>Inventario, ventas y reportes de la tienda</h1>
              <p>
                Cada usuario de prueba tiene un rol distinto en PostgreSQL y solo ve las secciones
                que su rol permite.
              </p>
            </div>

            <div className="demo-users">
              <p className="micro-label">
                Usuarios de prueba · contraseña <code>{DEMO_PASSWORD}</code>
              </p>
              {DEMO_USERS.map((demoUser, index) => (
                <button
                  className={`demo-user tone-${ROLE_TONES[demoUser.role]}${
                    loginForm.username === demoUser.username ? ' is-picked' : ''
                  }`}
                  key={demoUser.username}
                  style={{ '--i': index }}
                  type="button"
                  onClick={() => setLoginForm({ username: demoUser.username, password: DEMO_PASSWORD })}
                >
                  <span className="avatar sm">{demoUser.username.slice(0, 2).toUpperCase()}</span>
                  <span className="demo-user-text">
                    <b>{demoUser.username}</b>
                    <small>{demoUser.description}</small>
                  </span>
                  <span className="role-chip">{demoUser.role}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="auth-form">
            <div className="auth-form-head">
              <h2>Iniciar sesión</h2>
              <p>Elige un usuario de la lista o escríbelo. La sesión se guarda en una cookie HttpOnly.</p>
            </div>

            <form className="form" onSubmit={handleLoginSubmit}>
              <label className="field">
                <span>Usuario</span>
                <input
                  autoComplete="username"
                  id="login-username"
                  name="username"
                  type="text"
                  value={loginForm.username}
                  onChange={handleLoginFieldChange}
                  required
                />
              </label>

              <label className="field">
                <span>Contraseña</span>
                <input
                  autoComplete="current-password"
                  id="login-password"
                  name="password"
                  type="password"
                  value={loginForm.password}
                  onChange={handleLoginFieldChange}
                  required
                />
              </label>

              <button className="btn btn-primary btn-block" disabled={loggingIn} type="submit">
                {loggingIn ? 'Entrando…' : 'Entrar'}
              </button>
            </form>

            {loginFeedback ? (
              <Banner key={loginFeedback.message} type={loginFeedback.type}>
                {loginFeedback.message}
              </Banner>
            ) : null}
            {error ? <Banner type="error">{error}</Banner> : null}
          </section>
        </div>
      </div>
    )
  }

  function renderResumen() {
    const metrics = report.metrics ?? {}

    return (
      <div className="bento">
        <article className="tile tile-hero tone-mint reveal" style={{ '--i': 0 }}>
          <div className="tile-k">
            <span className="tile-icon">
              <Icon name="cart" />
            </span>
            Ventas del mes
            <span className="tile-tag">{currentMonth}</span>
          </div>
          <strong className="tile-v xl">
            <AnimatedNumber value={metrics.ventas_mes_actual} format={formatCurrency} />
          </strong>
          <p className="tile-sub">Últimas {recentChronological.length} ventas registradas</p>
          <div className="cols">
            {recentChronological.map((sale, index) => (
              <div
                className={`col tone-${PALETTE[index % PALETTE.length]}`}
                key={sale.id_venta}
                title={`Venta #${sale.id_venta} · ${sale.cliente} · ${formatCurrency(sale.total_venta)}`}
              >
                <span className="col-plot">
                  <span
                    className="col-bar"
                    style={{ '--h': `${(Number(sale.total_venta) / maxRecentSale) * 100}%`, '--j': index }}
                  >
                    <span className="col-val">{formatCurrency(sale.total_venta).replace(/\.00$/, '')}</span>
                  </span>
                </span>
                <span className="col-lbl">#{sale.id_venta}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="tile tile-kpi1 tone-blue reveal" style={{ '--i': 1 }}>
          <div className="tile-k">
            <span className="tile-icon">
              <Icon name="box" />
            </span>
            Productos activos
          </div>
          <strong className="tile-v">
            <AnimatedNumber value={metrics.total_productos} />
          </strong>
          <p className="tile-sub">
            {options.categories.length} categorías · {options.providers.length} proveedores
          </p>
        </article>

        <article className="tile tile-kpi2 tone-pink reveal" style={{ '--i': 2 }}>
          <div className="tile-k">
            <span className="tile-icon">
              <Icon name="users" />
            </span>
            Clientes registrados
          </div>
          <strong className="tile-v">
            <AnimatedNumber value={metrics.total_clientes} />
          </strong>
          <p className="tile-sub">Disponibles para registrar ventas</p>
        </article>

        <article className="tile tile-stock tone-amber reveal" style={{ '--i': 3 }}>
          <div className="tile-k">
            <span className="tile-icon">
              <Icon name="chart" />
            </span>
            Unidades en stock
          </div>
          <strong className="tile-v">
            <AnimatedNumber value={metrics.unidades_en_stock} />
          </strong>
          <div className="stack" role="img" aria-label="Stock por categoría">
            {stockSlices.map((slice, index) => (
              <i
                className={slice.tone === 'other' ? 'is-other' : `tone-${slice.tone}`}
                key={slice.name}
                style={{ '--w': `${(slice.units / totalStock) * 100}%`, '--j': index }}
                title={`${slice.name}: ${slice.units} unidades`}
              />
            ))}
          </div>
          <div className="legend">
            {stockSlices.map((slice) => (
              <span className={slice.tone === 'other' ? 'is-other' : `tone-${slice.tone}`} key={slice.name}>
                <i />
                {slice.name}
                <b>{slice.units}</b>
              </span>
            ))}
          </div>
        </article>

        <article className="tile tile-cats reveal" style={{ '--i': 4 }}>
          <div className="tile-head">
            <h2>Top categorías por ingresos</h2>
            <span className="panel-meta">GROUP BY</span>
          </div>
          <div className="hbars">
            {report.topCategories?.map((item, index) => (
              <div className={`hbar tone-${categoryTone(item.categoria)}`} key={item.categoria}>
                <span className="hbar-name">
                  <i />
                  {item.categoria}
                </span>
                <span className="track">
                  <i
                    style={{
                      '--w': `${(Number(item.ingresos) / maxCategoryRevenue) * 100}%`,
                      '--j': index,
                    }}
                  />
                </span>
                <b>{formatCurrency(item.ingresos)}</b>
              </div>
            ))}
          </div>
        </article>

        <article className="tile tile-sales reveal" style={{ '--i': 5 }}>
          <div className="tile-head">
            <h2>Ventas recientes</h2>
            <span className="panel-meta">vista_resumen_ventas</span>
          </div>
          <div className="list">
            {report.recentSales?.map((sale, index) => (
              <div className="list-row" key={sale.id_venta} style={{ '--j': index }}>
                <Avatar name={sale.cliente} />
                <span className="list-main">
                  <b>{sale.cliente}</b>
                  <small>
                    #{sale.id_venta} · {sale.empleado} · {sale.fecha}
                  </small>
                </span>
                <span className="list-amt">{formatCurrency(sale.total_venta)}</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    )
  }

  function renderClientes() {
    return (
      <div className="split">
        <section className="panel form-panel reveal" style={{ '--i': 0 }}>
          <div className="panel-head">
            <div>
              <h2>{clientForm.id ? 'Editar cliente' : 'Nuevo cliente'}</h2>
              <p>{clientForm.id ? `Registro #${clientForm.id}` : 'Los campos con * son obligatorios.'}</p>
            </div>
            {clientForm.id ? <span className="chip tone-amber">Editando</span> : null}
          </div>

          <form className="form" onSubmit={handleSubmitClient}>
            <div className="fields">
              <label className="field">
                <span>Nombre *</span>
                <input
                  id="client-nombre"
                  name="nombre"
                  type="text"
                  value={clientForm.nombre}
                  onChange={handleClientFieldChange}
                  required
                />
              </label>

              <label className="field">
                <span>Apellido *</span>
                <input
                  id="client-apellido"
                  name="apellido"
                  type="text"
                  value={clientForm.apellido}
                  onChange={handleClientFieldChange}
                  required
                />
              </label>

              <label className="field wide">
                <span>Email *</span>
                <input
                  id="client-email"
                  name="email"
                  type="email"
                  value={clientForm.email}
                  onChange={handleClientFieldChange}
                  required
                />
              </label>

              <label className="field wide">
                <span>Teléfono</span>
                <input
                  id="client-telefono"
                  name="telefono"
                  type="text"
                  value={clientForm.telefono}
                  onChange={handleClientFieldChange}
                />
              </label>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" disabled={savingClient} type="submit">
                {savingClient ? 'Guardando…' : clientForm.id ? 'Actualizar cliente' : 'Crear cliente'}
              </button>
              <button className="btn btn-ghost" type="button" onClick={resetClientForm}>
                {clientForm.id ? 'Cancelar' : 'Limpiar'}
              </button>
            </div>
          </form>

          {clientFeedback ? (
            <Banner key={clientFeedback.message} type={clientFeedback.type}>
              {clientFeedback.message}
            </Banner>
          ) : null}
        </section>

        <section className="panel reveal" style={{ '--i': 1 }}>
          <div className="panel-head">
            <div>
              <h2>Clientes registrados</h2>
              <p>{clients.length} clientes en la base de datos</p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th className="num">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client, index) => (
                  <tr
                    className={String(client.id_cliente) === clientForm.id ? 'is-editing' : undefined}
                    key={client.id_cliente}
                    style={{ '--r': Math.min(index, 14) }}
                  >
                    <td>
                      <span className="cell-person">
                        <Avatar name={`${client.nombre} ${client.apellido}`} small />
                        {client.nombre} {client.apellido}
                      </span>
                    </td>
                    <td className="muted">{client.email}</td>
                    <td className="mono muted">{client.telefono || '-'}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          aria-label={`Editar a ${client.nombre} ${client.apellido}`}
                          className="icon-btn"
                          title="Editar"
                          type="button"
                          onClick={() => startEditingClient(client)}
                        >
                          <Icon name="edit" />
                        </button>
                        {can(['rol_admin']) ? (
                          <button
                            aria-label={`Eliminar a ${client.nombre} ${client.apellido}`}
                            className="icon-btn danger"
                            title="Eliminar"
                            type="button"
                            onClick={() => handleDeleteClient(client)}
                          >
                            <Icon name="trash" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    )
  }

  function renderProductos() {
    return (
      <div className="split">
        <section className="panel form-panel reveal" style={{ '--i': 0 }}>
          <div className="panel-head">
            <div>
              <h2>{productForm.id ? 'Editar producto' : 'Nuevo producto'}</h2>
              <p>{productForm.id ? `Registro #${productForm.id}` : 'Todos los campos son obligatorios.'}</p>
            </div>
            {productForm.id ? <span className="chip tone-amber">Editando</span> : null}
          </div>

          <form className="form" onSubmit={handleSubmitProduct}>
            <div className="fields">
              <label className="field wide">
                <span>Nombre</span>
                <input
                  id="product-nombre"
                  name="nombre"
                  type="text"
                  value={productForm.nombre}
                  onChange={handleProductFieldChange}
                  required
                />
              </label>

              <label className="field">
                <span>Precio (USD)</span>
                <input
                  id="product-precio"
                  min="0.01"
                  name="precio"
                  step="0.01"
                  type="number"
                  value={productForm.precio}
                  onChange={handleProductFieldChange}
                  required
                />
              </label>

              <label className="field">
                <span>Stock</span>
                <input
                  id="product-stock"
                  min="0"
                  name="stock"
                  step="1"
                  type="number"
                  value={productForm.stock}
                  onChange={handleProductFieldChange}
                  required
                />
              </label>

              <label className="field wide">
                <span>Categoría</span>
                <select
                  id="product-categoria"
                  name="idCategoria"
                  value={productForm.idCategoria}
                  onChange={handleProductFieldChange}
                  required
                >
                  {options.categories.map((category) => (
                    <option key={category.id_categoria} value={category.id_categoria}>
                      {category.nombre}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field wide">
                <span>Proveedor</span>
                <select
                  id="product-proveedor"
                  name="idProveedor"
                  value={productForm.idProveedor}
                  onChange={handleProductFieldChange}
                  required
                >
                  {options.providers.map((provider) => (
                    <option key={provider.id_proveedor} value={provider.id_proveedor}>
                      {provider.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" disabled={savingProduct} type="submit">
                {savingProduct ? 'Guardando…' : productForm.id ? 'Actualizar producto' : 'Crear producto'}
              </button>
              <button className="btn btn-ghost" type="button" onClick={resetProductForm}>
                {productForm.id ? 'Cancelar' : 'Limpiar'}
              </button>
            </div>
          </form>

          {productFeedback ? (
            <Banner key={productFeedback.message} type={productFeedback.type}>
              {productFeedback.message}
            </Banner>
          ) : null}
        </section>

        <section className="panel reveal" style={{ '--i': 1 }}>
          <div className="panel-head">
            <div>
              <h2>Inventario</h2>
              <p>{products.length} productos · stock bajo en rojo, medio en ámbar</p>
            </div>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Proveedor</th>
                  <th className="num">Precio</th>
                  <th className="num">Stock</th>
                  <th className="num">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr
                    className={String(product.id_producto) === productForm.id ? 'is-editing' : undefined}
                    key={product.id_producto}
                    style={{ '--r': Math.min(index, 14) }}
                  >
                    <td className="strong">{product.nombre}</td>
                    <td>
                      <span className={`chip tone-${categoryTone(product.categoria)}`}>{product.categoria}</span>
                    </td>
                    <td className="muted">{product.proveedor}</td>
                    <td className="num">{formatCurrency(product.precio)}</td>
                    <td className="num">
                      <span className={`stock tone-${stockTone(Number(product.stock))}`}>
                        <span className="stock-bar">
                          <i style={{ '--w': `${(Number(product.stock) / maxProductStock) * 100}%` }} />
                        </span>
                        <b className="stock-num">{product.stock}</b>
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          aria-label={`Editar ${product.nombre}`}
                          className="icon-btn"
                          title="Editar"
                          type="button"
                          onClick={() => startEditingProduct(product)}
                        >
                          <Icon name="edit" />
                        </button>
                        {can(['rol_admin']) ? (
                          <button
                            aria-label={`Eliminar ${product.nombre}`}
                            className="icon-btn danger"
                            title="Eliminar"
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                          >
                            <Icon name="trash" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    )
  }

  function renderVenta() {
    const stockAvailable = selectedProduct ? Number(selectedProduct.stock) : 0
    const meterWidth = stockAvailable > 0 ? Math.min(100, (saleQuantity / stockAvailable) * 100) : 100

    return (
      <div className="split split-sale">
        <section className="panel reveal" style={{ '--i': 0 }}>
          <div className="panel-head">
            <div>
              <h2>Datos de la venta</h2>
              <p>Elige cliente, empleado, producto y cantidad.</p>
            </div>
          </div>

          <form className="form" onSubmit={handleSubmitSale}>
            <div className="fields">
              <label className="field">
                <span>Cliente</span>
                <select
                  id="sale-client"
                  name="clientId"
                  value={saleForm.clientId}
                  onChange={handleSaleFieldChange}
                  required
                >
                  {options.clients.map((client) => (
                    <option key={client.id_cliente} value={client.id_cliente}>
                      {client.cliente}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Empleado</span>
                <select
                  id="sale-employee"
                  name="employeeId"
                  value={saleForm.employeeId}
                  onChange={handleSaleFieldChange}
                  required
                >
                  {options.employees.map((employee) => (
                    <option key={employee.id_empleado} value={employee.id_empleado}>
                      {employee.empleado}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field wide">
                <span>Producto</span>
                <select
                  id="sale-product"
                  name="productId"
                  value={saleForm.productId}
                  onChange={handleSaleFieldChange}
                  required
                >
                  {options.products.map((product) => (
                    <option key={product.id_producto} value={product.id_producto}>
                      {product.producto}
                    </option>
                  ))}
                </select>
              </label>

              <div className="field">
                <label htmlFor="sale-quantity">
                  <span>Cantidad</span>
                </label>
                <div className="stepper">
                  <button aria-label="Restar una unidad" type="button" onClick={() => adjustQuantity(-1)}>
                    <Icon name="minus" />
                  </button>
                  <input
                    id="sale-quantity"
                    min="1"
                    name="quantity"
                    type="number"
                    value={saleForm.quantity}
                    onChange={handleSaleFieldChange}
                    required
                  />
                  <button aria-label="Sumar una unidad" type="button" onClick={() => adjustQuantity(1)}>
                    <Icon name="plus" />
                  </button>
                </div>
              </div>
            </div>

            <button className="btn btn-primary btn-block" disabled={submittingSale} type="submit">
              {submittingSale ? 'Registrando venta…' : 'Registrar venta'}
            </button>
          </form>

          {saleFeedback ? (
            <Banner key={saleFeedback.message} type={saleFeedback.type}>
              {saleFeedback.message}
            </Banner>
          ) : null}
        </section>

        <aside className="panel ticket reveal" style={{ '--i': 1 }}>
          <div className="panel-head">
            <div>
              <h2>Resumen</h2>
              <p>Se calcula antes de enviar</p>
            </div>
          </div>

          <p className="ticket-product">{selectedProduct ? selectedProduct.producto : 'Sin producto'}</p>

          <dl className="kv">
            <dt>Precio unitario</dt>
            <dd>{selectedProduct ? formatCurrency(selectedProduct.precio) : '-'}</dd>
            <dt>Cantidad</dt>
            <dd>× {saleQuantity}</dd>
            <dt>Stock disponible</dt>
            <dd>{selectedProduct ? stockAvailable : '-'}</dd>
          </dl>

          <div className={`meter tone-${exceedsStock ? 'coral' : 'mint'}`}>
            <i style={{ '--w': `${meterWidth}%` }} />
          </div>

          <div className={`ticket-total${exceedsStock ? ' is-over' : ''}`}>
            <span>Total estimado</span>
            <strong>
              <AnimatedNumber value={saleTotal} format={formatCurrency} />
            </strong>
          </div>

          <p className={`hint${exceedsStock ? ' warn' : ''}`}>
            {exceedsStock
              ? 'La cantidad supera el stock. Si registras la venta, PostgreSQL hará ROLLBACK y no se guarda nada.'
              : 'Prueba con una cantidad mayor al stock para ver el ROLLBACK.'}
          </p>

          <div className="steps" data-state={txState}>
            <p className="micro-label">Transacción</p>
            {transactionSteps.map((step, index) => (
              <div className="step" key={`${step}-${index}`} style={{ '--j': index }}>
                <span className="step-dot" />
                <code>{step}</code>
              </div>
            ))}
          </div>
        </aside>
      </div>
    )
  }

  function renderSql() {
    return (
      <>
        <div className="filters reveal" style={{ '--i': 0 }}>
          <button
            className={`filter tone-text${sqlFilter ? '' : ' is-on'}`}
            type="button"
            onClick={() => setSqlFilter(null)}
          >
            <i />
            Todas
            <b>{sections.length}</b>
          </button>
          {Object.entries(categoryCount).map(([category, total]) => (
            <button
              className={`filter tone-${QUERY_TONES[category] ?? 'blue'}${sqlFilter === category ? ' is-on' : ''}`}
              key={category}
              type="button"
              onClick={() => setSqlFilter(category)}
            >
              <i />
              {category}
              <b>{total}</b>
            </button>
          ))}
        </div>

        <div className="query-grid" key={sqlFilter ?? 'all'}>
          {visibleSections.map((section, index) => (
            <article
              className={`panel query-card tone-${QUERY_TONES[section.category] ?? 'blue'} reveal`}
              key={section.id}
              style={{ '--i': index + 1 }}
            >
              <div className="panel-head">
                <div>
                  <span className="chip">{section.category}</span>
                  <h2>{section.title}</h2>
                  <p>{section.description}</p>
                </div>
                <span className="panel-meta">{section.rows.length} filas</span>
              </div>
              <DataTable columns={section.columns} rows={section.rows} />
            </article>
          ))}
        </div>
      </>
    )
  }

  const renderers = {
    resumen: renderResumen,
    clientes: renderClientes,
    productos: renderProductos,
    venta: renderVenta,
    sql: renderSql,
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <BrandMark />
          <div>
            <b>OmniMarket</b>
            <small>Proyecto 3 · DB1</small>
            <small>Lázaro Díaz · 24713</small>
          </div>
        </div>

        <nav aria-label="Secciones" className="nav" ref={navRef}>
          <span className="micro-label nav-label">Secciones</span>
          <span aria-hidden="true" className="nav-indicator" ref={indicatorRef} />
          {visibleViews.map((item) => (
            <button
              aria-current={item.id === activeView ? 'page' : undefined}
              className={`nav-item tone-${item.tone}${item.id === activeView ? ' is-active' : ''}`}
              key={item.id}
              type="button"
              onClick={() => changeView(item.id)}
            >
              <span className="nav-icon">
                <Icon name={item.icon} />
              </span>
              {item.label}
              {navCounts[item.id] !== undefined ? <span className="nav-count">{navCounts[item.id]}</span> : null}
            </button>
          ))}
        </nav>

        <div className="side-foot">
          <div className={`user-card tone-${ROLE_TONES[user?.rol] ?? 'blue'}`}>
            <span className="avatar">{initials(user?.nombreMostrar)}</span>
            <div className="user-meta">
              <b>{user?.nombreMostrar}</b>
              <small>
                {user?.username} · {user?.cargo}
              </small>
              <span className="role-chip">{user?.rol}</span>
            </div>
          </div>
          <div className="side-actions">
            <button
              className="btn btn-soft btn-sm tone-violet"
              disabled={loading}
              type="button"
              onClick={() => loadAppData()}
            >
              <Icon name="refresh" />
              Recargar
            </button>
            <button
              className="btn btn-soft btn-sm tone-coral"
              disabled={loggingOut}
              type="button"
              onClick={handleLogout}
            >
              <Icon name="logout" />
              {loggingOut ? 'Saliendo…' : 'Salir'}
            </button>
          </div>
        </div>
      </aside>

      <main className={`main tone-${currentView.tone}`}>
        <header className="view-head" key={`head-${activeView}`}>
          <div className="view-title">
            <p className="eyebrow">
              <span className="dot" />
              Última carga ·{' '}
              {generatedAt ? new Date(generatedAt).toLocaleString('es-GT') : 'pendiente'}
            </p>
            <h1>{currentView.title}</h1>
            <p className="lede">{currentView.description}</p>
          </div>

          {activeView === 'resumen' ? (
            <button className="btn btn-primary" disabled={downloadingPdf} type="button" onClick={handleExportPdf}>
              <Icon name="download" />
              {downloadingPdf ? 'Generando PDF…' : 'Exportar PDF'}
            </button>
          ) : null}
        </header>

        {error ? <Banner type="error">{error}</Banner> : null}

        <div className="view" key={activeView}>
          {loading ? <Skeleton /> : renderers[activeView]?.()}
        </div>
      </main>
    </div>
  )
}

export default App
