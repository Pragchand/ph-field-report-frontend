import { Box, Typography } from "@mui/material";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const barData = [
  { name: "Jan", donations: 400 },
  { name: "Feb", donations: 300 },
  { name: "Mar", donations: 500 },
  { name: "Apr", donations: 200 },
];

const pieData = [
  { name: "Campaign A", value: 40 },
  { name: "Campaign B", value: 30 },
  { name: "Campaign C", value: 30 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28"];

const Dashboard = () => {
  return (
      <Box>
        <Box sx={{ mt: 4, p: 3, mb: 4, borderRadius: 2, boxShadow: 3 }}>
          <Typography variant="h4" fontWeight="bold" color="text.primary">
            Pure Hands Field Report
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back! Here's an overview of your activities.
          </Typography>
        </Box>

        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
          }}
        >
          <Box sx={{ p: 3, borderRadius: 2, boxShadow: 2, "&:hover": { boxShadow: 6 } }}>
            <Typography variant="h6" color="text.primary">
              Total Donations
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="success.main" mt={1}>
              $5,200
            </Typography>
          </Box>

          <Box sx={{ p: 3, borderRadius: 2, boxShadow: 2, "&:hover": { boxShadow: 6 } }}>
            <Typography variant="h6" color="text.primary">
              Active Campaigns
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="primary.main" mt={1}>
              12
            </Typography>
          </Box>

          <Box sx={{ p: 3, borderRadius: 2, boxShadow: 2, "&:hover": { boxShadow: 6 } }}>
            <Typography variant="h6" color="text.primary">
              Volunteers
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="secondary.main" mt={1}>
              34
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            mt: 4,
          }}
        >
          <Box sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
            <Typography variant="h6" mb={2}>
              Donations Over Time
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="donations" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Box>

          <Box sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
            <Typography variant="h6" mb={2}>
              Campaign Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  label
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Box>
        </Box>
      </Box>
  );
};

export default Dashboard;
