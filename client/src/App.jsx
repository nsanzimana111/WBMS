import React, { useEffect, useMemo, useState } from 'react';
import { Car, CreditCard, LogOut, Package, RefreshCw, Trash2, UserPlus, Users } from 'lucide-react';
import { api } from './services/api.js';

const emptyVehicle = {
  license_plate: '',
  vehicle_type: '',
  vehicle_size: 'Small',
  owner_name: '',
  owner_phone: '',
  package_id: ''
};

function money(value) {
  return `FRW ${Number(value || 0).toLocaleString()}`;
}

function dateTime(value) {
  return value ? new Date(value).toLocaleString() : '';
}

function calculatedAmount(vehicle, packages) {
  if (!vehicle) return 0;
  const defaultPrices = {
    Small: { Basic: 2000, Special: 3500, Vip: 9000 },
    Medium: { Basic: 5000, Special: 7000, Vip: 12000 },
    'Big/Long': { Basic: 8000, Special: 12000, Vip: 15000 }
  };
  const defaultAmount = defaultPrices[vehicle.vehicle_size]?.[vehicle.package_name];
  if (defaultAmount) return defaultAmount;

  const pkg = packages.find((item) => String(item.package_id) === String(vehicle.package_id));
  const multipliers = { Small: 1, Medium: 1.5, 'Big/Long': 2 };
  return Math.round(Number(pkg?.fee_charged || 0) * (multipliers[vehicle.vehicle_size] || 1));
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', password: '' });
  const [packages, setPackages] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [dailyReport, setDailyReport] = useState(null);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [vehicleForm, setVehicleForm] = useState(emptyVehicle);
  const [paymentForm, setPaymentForm] = useState({ vehicle_id: '', payment_date: '' });
  const [packageForm, setPackageForm] = useState({ package_name: '', fee_charged: 0 });
  const [newUserForm, setNewUserForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [apiError, setApiError] = useState('');

  async function loadSession() {
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setApiError('');
    } catch (err) {
      setApiError('Cannot connect to server. Please make sure the backend is running (npm run dev) and MySQL is started in XAMPP.');
      setUser(null);
    }
  }

  async function loadData() {
    const [pkgData, vehicleData, paymentData, userData, dailyData, weeklyData] = await Promise.all([
      api.get('/packages'),
      api.get('/vehicles'),
      api.get('/payments'),
      api.get('/users'),
      api.get('/reports/daily'),
      api.get('/reports/weekly')
    ]);
    setPackages(pkgData);
    setVehicles(vehicleData);
    setPayments(paymentData);
    setUsers(userData);
    setDailyReport(dailyData);
    setWeeklyReport(weeklyData);
    if (!vehicleForm.package_id && pkgData[0]) {
      setVehicleForm((current) => ({ ...current, package_id: String(pkgData[0].package_id) }));
    }
  }

  useEffect(() => {
    loadSession().catch(() => setUser(null));
  }, []);

  useEffect(() => {
    if (user) {
      loadData().catch((err) => setError(err.message));
    }
  }, [user]);

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => String(vehicle.vehicle_id) === String(paymentForm.vehicle_id)),
    [paymentForm.vehicle_id, vehicles]
  );
  const paidVehicleIds = useMemo(
    () => new Set(payments.map((payment) => String(payment.vehicle_id))),
    [payments]
  );

  async function handleAuth(event) {
    event.preventDefault();
    setError('');
    try {
      const data = await api.post(`/auth/${authMode === 'login' ? 'login' : 'register'}`, authForm);
      setUser(data.user);
      setMessage(authMode === 'login' ? 'Logged in successfully.' : 'Account created.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    await api.post('/auth/logout', {});
    setUser(null);
    setMessage('');
  }

  async function submitVehicle(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/vehicles', vehicleForm);
      setVehicleForm({ ...emptyVehicle, package_id: packages[0]?.package_id || '' });
      setMessage('Vehicle recorded.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitPayment(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/payments', paymentForm);
      setPaymentForm({ vehicle_id: '', payment_date: '' });
      setMessage('Payment recorded.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitPackage(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/packages', packageForm);
      setPackageForm({ package_name: '', fee_charged: 0 });
      setMessage('Package added.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function submitUser(event) {
    event.preventDefault();
    setError('');
    try {
      await api.post('/users', newUserForm);
      setNewUserForm({ username: '', password: '' });
      setMessage('User account added.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRow(resource, id) {
    setError('');
    try {
      await api.delete(`/${resource}/${id}`);
      setMessage('Record deleted.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (apiError) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-2xl font-bold text-red-700">!</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Server Connection Error</h1>
          <p className="text-gray-600 mb-6">{apiError}</p>
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6 text-left">
            <p className="text-sm font-semibold text-red-800 mb-2">To fix this issue:</p>
            <ol className="text-sm text-red-700 list-decimal list-inside space-y-1">
              <li>Start XAMPP Control Panel</li>
              <li>Click "Start" for MySQL</li>
              <li>Run: <code className="bg-red-100 px-2 py-1 rounded">npm run dev</code></li>
            </ol>
          </div>
          <button 
            onClick={() => loadSession()} 
            className="w-full bg-sea text-white py-3 rounded-md font-semibold hover:bg-teal-800 transition"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-100 px-4 py-8">
        <section className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-sea">Washing Bay Management</p>
            <h1 className="mt-3 text-4xl font-bold text-ink">Reception desk for vehicles, payments, and reports</h1>
            <p className="mt-4 max-w-xl text-gray-600">
              Record vehicle details, charge by size and package, and track daily or weekly income from one practical dashboard.
            </p>
          </div>

          <form onSubmit={handleAuth} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex rounded-md bg-gray-100 p-1">
              <button type="button" onClick={() => setAuthMode('login')} className={`flex-1 rounded px-3 py-2 text-sm font-semibold ${authMode === 'login' ? 'bg-white text-sea shadow-sm' : 'text-gray-600'}`}>
                Login
              </button>
              <button type="button" onClick={() => setAuthMode('register')} className={`flex-1 rounded px-3 py-2 text-sm font-semibold ${authMode === 'register' ? 'bg-white text-sea shadow-sm' : 'text-gray-600'}`}>
                Create Account
              </button>
            </div>
            {error && <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="space-y-4">
              <Field label="Username">
                <input value={authForm.username} onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} />
              </Field>
              <Field label="Password">
                <input type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
              </Field>
              <button className="w-full rounded-md bg-sea px-4 py-2.5 font-semibold text-white hover:bg-teal-800">
                {authMode === 'login' ? 'Login' : 'Create Account'}
              </button>
            </div>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sea">Washing Bay Management</p>
            <h1 className="text-2xl font-bold text-ink">Reception Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Signed in as <strong>{user.Username}</strong></span>
            <button onClick={loadData} className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
              <RefreshCw size={16} /> Refresh
            </button>
            <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white hover:bg-gray-700">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {(message || error) && (
          <div className={`mb-5 rounded-md px-4 py-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
            {error || message}
          </div>
        )}

        <section className="grid gap-4 md:grid-cols-3">
          <Metric title="Today Revenue" value={money(dailyReport?.summary?.total_amount)} />
          <Metric title="Weekly Revenue" value={money(weeklyReport?.summary?.total_amount)} />
          <Metric title="Vehicles Recorded" value={vehicles.length} />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
          <Panel title="Record Vehicle" icon={<Car size={18} />}>
            <form onSubmit={submitVehicle} className="grid gap-4 sm:grid-cols-2">
              <Field label="License Plate">
                <input value={vehicleForm.license_plate} onChange={(e) => setVehicleForm({ ...vehicleForm, license_plate: e.target.value })} required />
              </Field>
              <Field label="Vehicle Type">
                <input placeholder="Car, bus, truck..." value={vehicleForm.vehicle_type} onChange={(e) => setVehicleForm({ ...vehicleForm, vehicle_type: e.target.value })} required />
              </Field>
              <Field label="Vehicle Size">
                <select value={vehicleForm.vehicle_size} onChange={(e) => setVehicleForm({ ...vehicleForm, vehicle_size: e.target.value })}>
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Big/Long</option>
                </select>
              </Field>
              <Field label="Package">
                <select value={vehicleForm.package_id} onChange={(e) => setVehicleForm({ ...vehicleForm, package_id: e.target.value })} required>
                  <option value="">Select package</option>
                  {packages.map((pkg) => <option key={pkg.package_id} value={pkg.package_id}>{pkg.package_name}</option>)}
                </select>
              </Field>
              <Field label="Owner Name">
                <input value={vehicleForm.owner_name} onChange={(e) => setVehicleForm({ ...vehicleForm, owner_name: e.target.value })} required />
              </Field>
              <Field label="Owner Phone">
                <input value={vehicleForm.owner_phone} onChange={(e) => setVehicleForm({ ...vehicleForm, owner_phone: e.target.value })} required />
              </Field>
              <button className="sm:col-span-2 rounded-md bg-sea px-4 py-2.5 font-semibold text-white hover:bg-teal-800">Save Vehicle</button>
            </form>
          </Panel>

          <Panel title="Record Payment" icon={<CreditCard size={18} />}>
            <form onSubmit={submitPayment} className="space-y-4">
              <Field label="Vehicle">
                <select value={paymentForm.vehicle_id} onChange={(e) => setPaymentForm({ ...paymentForm, vehicle_id: e.target.value })} required>
                  <option value="">Select vehicle</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.vehicle_id} value={vehicle.vehicle_id}>
                      {vehicle.license_plate} - {vehicle.vehicle_size} - {vehicle.package_name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Payment Date">
                <input type="datetime-local" value={paymentForm.payment_date} onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })} />
              </Field>
              <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Amount is calculated automatically from vehicle size and package. Selected: {selectedVehicle ? `${selectedVehicle.vehicle_size} / ${selectedVehicle.package_name} / ${money(calculatedAmount(selectedVehicle, packages))}` : 'none'}.
              </div>
              <button className="w-full rounded-md bg-amberline px-4 py-2.5 font-semibold text-white hover:bg-amber-600">Save Payment</button>
            </form>
          </Panel>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Panel title="Packages" icon={<Package size={18} />}>
            <form onSubmit={submitPackage} className="mb-4 grid gap-3 sm:grid-cols-[1fr_120px_auto]">
              <input placeholder="Package name" value={packageForm.package_name} onChange={(e) => setPackageForm({ ...packageForm, package_name: e.target.value })} required />
              <input type="number" min="0" placeholder="Small fee" value={packageForm.fee_charged} onChange={(e) => setPackageForm({ ...packageForm, fee_charged: e.target.value })} />
              <button className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">Add</button>
            </form>
            <SimpleTable headers={['Name', 'Small Fee', '']}>
              {packages.map((pkg) => (
                <tr key={pkg.package_id}>
                  <td>{pkg.package_name}</td>
                  <td>{money(pkg.fee_charged)}</td>
                  <td className="text-right">
                    <IconDeleteButton label="Delete package" onClick={() => deleteRow('packages', pkg.package_id)} />
                  </td>
                </tr>
              ))}
            </SimpleTable>
          </Panel>

          <Panel title="Staff Accounts" icon={<Users size={18} />}>
            <form onSubmit={submitUser} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <input placeholder="Username" value={newUserForm.username} onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })} required />
              <input placeholder="Password" type="password" value={newUserForm.password} onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })} required />
              <button className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
                <UserPlus size={16} /> Create
              </button>
            </form>
            <div className="mt-4">
              <SimpleTable headers={['Username', 'Created', '']}>
                {users.map((staffUser) => (
                  <tr key={staffUser.UserId}>
                    <td>{staffUser.Username}</td>
                    <td>{dateTime(staffUser.created_at)}</td>
                    <td className="text-right">
                      <IconDeleteButton
                        disabled={staffUser.UserId === user.UserId}
                        label={staffUser.UserId === user.UserId ? 'Current user' : 'Delete user'}
                        onClick={() => deleteRow('users', staffUser.UserId)}
                      />
                    </td>
                  </tr>
                ))}
              </SimpleTable>
            </div>
          </Panel>
        </section>

        <section className="mt-6 grid gap-6">
          <Panel title="Vehicles">
            <SimpleTable headers={['Plate', 'Type', 'Size', 'Owner', 'Phone', 'Package', 'Status', '']}>
              {vehicles.map((vehicle) => (
                <tr key={vehicle.vehicle_id}>
                  <td>{vehicle.license_plate}</td>
                  <td>{vehicle.vehicle_type}</td>
                  <td>{vehicle.vehicle_size}</td>
                  <td>{vehicle.owner_name}</td>
                  <td>{vehicle.owner_phone}</td>
                  <td>{vehicle.package_name}</td>
                  <td>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${paidVehicleIds.has(String(vehicle.vehicle_id)) ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {paidVehicleIds.has(String(vehicle.vehicle_id)) ? 'Paid' : money(calculatedAmount(vehicle, packages))}
                    </span>
                  </td>
                  <td className="text-right">
                    <IconDeleteButton label="Delete vehicle" onClick={() => deleteRow('vehicles', vehicle.vehicle_id)} />
                  </td>
                </tr>
              ))}
            </SimpleTable>
          </Panel>

          <Panel title="Payments">
            <SimpleTable headers={['Date', 'Plate', 'Owner', 'Size', 'Package', 'Amount', '']}>
              {payments.map((payment) => (
                <tr key={payment.payment_id}>
                  <td>{dateTime(payment.payment_date)}</td>
                  <td>{payment.license_plate}</td>
                  <td>{payment.owner_name}</td>
                  <td>{payment.vehicle_size}</td>
                  <td>{payment.package_name}</td>
                  <td>{money(payment.amount)}</td>
                  <td className="text-right">
                    <IconDeleteButton label="Delete payment" onClick={() => deleteRow('payments', payment.payment_id)} />
                  </td>
                </tr>
              ))}
            </SimpleTable>
          </Panel>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <Report title="Daily Report" report={dailyReport} />
          <Report title="Weekly Report" report={weeklyReport} />
        </section>
      </div>
    </main>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <label>{label}</label>
      {children}
    </div>
  );
}

function Panel({ title, icon, children }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-lg font-bold text-ink">
        {icon}
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Metric({ title, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}

function SimpleTable({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            {headers.map((header) => <th key={header} className="px-3 py-2 font-semibold">{header}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 [&_td]:px-3 [&_td]:py-2.5">{children}</tbody>
      </table>
    </div>
  );
}

function IconDeleteButton({ label, disabled = false, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
    >
      <Trash2 size={16} />
    </button>
  );
}

function Report({ title, report }) {
  return (
    <Panel title={title}>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <Metric title="Payments" value={report?.summary?.total_payments || 0} />
        <Metric title="Revenue" value={money(report?.summary?.total_amount)} />
      </div>
      <SimpleTable headers={['Package', 'Payments', 'Revenue']}>
        {(report?.byPackage || []).map((row) => (
          <tr key={row.package_name}>
            <td>{row.package_name}</td>
            <td>{row.total_payments}</td>
            <td>{money(row.total_amount)}</td>
          </tr>
        ))}
      </SimpleTable>
    </Panel>
  );
}
