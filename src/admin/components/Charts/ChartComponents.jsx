import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899'];

// Simple placeholder chart component
const SimplePlaceholder = ({ title = 'Chart' }) => (
  <div className="w-full h-full flex items-center justify-center bg-dark-light rounded-lg border border-dark">
    <div className="text-center">
      <p className="text-gray-netflix mb-2">{title}</p>
      <p className="text-xs text-gray-netflix-light">Chart loading...</p>
    </div>
  </div>
);

export const RevenueChart = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis dataKey="date" stroke="#999" />
      <YAxis stroke="#999" />
      <Tooltip
        contentStyle={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          color: '#fff',
        }}
      />
      <Legend />
      <Line
        type="monotone"
        dataKey="revenue"
        stroke="#3B82F6"
        strokeWidth={2}
        dot={{ fill: '#3B82F6', r: 4 }}
        activeDot={{ r: 6 }}
        name="Doanh thu"
      />
    </LineChart>
  </ResponsiveContainer>
);

export const SubscriptionsChart = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis dataKey="name" stroke="#999" />
      <YAxis stroke="#999" />
      <Tooltip
        contentStyle={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          color: '#fff',
        }}
      />
      <Legend />
      <Bar dataKey="active" fill="#22C55E" name="Hoạt động" />
      <Bar dataKey="inactive" fill="#EF4444" name="Hết hạn" />
      <Bar dataKey="expiring" fill="#F97316" name="Sắp hết" />
    </BarChart>
  </ResponsiveContainer>
);

export const UserGrowthChart = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis dataKey="date" stroke="#999" />
      <YAxis stroke="#999" />
      <Tooltip
        contentStyle={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          color: '#fff',
        }}
      />
      <Legend />
      <Line
        type="monotone"
        dataKey="total"
        stroke="#8B5CF6"
        strokeWidth={2}
        dot={{ fill: '#8B5CF6', r: 4 }}
        activeDot={{ r: 6 }}
        name="Tổng người dùng"
      />
      <Line
        type="monotone"
        dataKey="new"
        stroke="#EC4899"
        strokeWidth={2}
        dot={{ fill: '#EC4899', r: 4 }}
        activeDot={{ r: 6 }}
        name="Người dùng mới"
      />
    </LineChart>
  </ResponsiveContainer>
);

export const ContentBreakdownChart = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        labelLine={false}
        label={({ name, value }) => `${name}: ${value}`}
        outerRadius={100}
        fill="#8884d8"
        dataKey="value"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip
        contentStyle={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          color: '#fff',
        }}
      />
    </PieChart>
  </ResponsiveContainer>
);

export const TopMoviesChart = ({ data, height = 300 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} layout="vertical">
      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
      <XAxis type="number" stroke="#999" />
      <YAxis dataKey="name" type="category" stroke="#999" width={100} />
      <Tooltip
        contentStyle={{
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          color: '#fff',
        }}
      />
      <Bar dataKey="views" fill="#3B82F6" name="Lượt xem" />
    </BarChart>
  </ResponsiveContainer>
);
