import { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";
import { LineChart } from "recharts";
import { Line } from "recharts";
import { XAxis } from "recharts";
import { YAxis } from "recharts";
import { CartesianGrid } from "recharts";
import { Tooltip } from "recharts";
import { Legend } from "recharts";
import { ResponsiveContainer } from "recharts";
import { PieChart } from "recharts";
import { Pie } from "recharts";
import { Cell } from "recharts";


type DonationStats = {
  total_donations: number;
  percentage_difference: number;
};

type EventStats = {
  total_events: number;
  difference: number;
};

type DonorStats = {
  total_donors: number;
  percentage_difference: number;
};

const lineData = [
  { name: "Jan", users: 400 },
  { name: "Feb", users: 300 },
  { name: "Mar", users: 500 },
  { name: "Apr", users: 700 },
  { name: "May", users: 600 },
  { name: "Jun", users: 800 },
];

const pieData = [
  { name: "Completed", value: 240 },
  { name: "In Progress", value: 120 },
  { name: "Pending", value: 90 },
];

const COLORS = ["#4caf50", "#2196f3", "#ff9800"];
const Dashboard = () => {
  const [donationStats, setDonationStats] = useState<DonationStats>({
    total_donations: 0,
    percentage_difference: 0,
  });

  const [eventStats, setEventStats] = useState<EventStats>({
    total_events: 0,
    difference: 0,
  });

  const [donorStats, setDonorStats] = useState<DonorStats | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [regions, setRegions] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

        // Add region_id parameter dynamically
        const regionParam =
          selectedRegion !== "all" ? `?region_id=${selectedRegion}` : "";

        const donationRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/donation_stats${regionParam}`,
          { headers }
        );
        setDonationStats(donationRes.data);

        const eventRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/events/event_stats${regionParam}`,
          { headers }
        );
        setEventStats(eventRes.data);

        const donorRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/donors/donor_stats${regionParam}`,
          { headers }
        );
        setDonorStats(donorRes.data);
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, [selectedRegion]);


  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/regions/`, { headers });
        setRegions(res.data)
      } catch (err) {
        console.error("Error fetching regions:", err);
      }
    };
    fetchRegions();
  }, []);

  const filteredLineData = lineData.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion =
      selectedRegion === "all" || item.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });


  return (
    <Box p={2}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-start",
          mb: 2,
        }}
      >
        <TextField
          label="Search..."
          variant="outlined"
          size="small"
          fullWidth
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        // sx={{ width: 250 }}
        />
        <FormControl size="small" sx={{ minWidth: 200, ml: 2 }}>
          <InputLabel>Filter by Region</InputLabel>
          <Select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            label="Filter by Region"
          >
            <MenuItem value="all">All Regions</MenuItem>
            {regions.map((region) => (
              <MenuItem key={region.region_id} value={region.region_id}>
                {region.region_name}
              </MenuItem>
            ))}

          </Select>
        </FormControl>
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
        }}
      >
        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Total Fundraising
          </Typography>
          <Typography variant="h4" fontWeight="bold" mt={1}>
            ${donationStats?.total_donations?.toLocaleString() ?? 0}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Amount raised this month
          </Typography>
          <Typography
            variant="body2"
            fontWeight="bold"
            color={(donationStats?.percentage_difference ?? 0) >= 0 ? "success.main" : "error.main"}
            mt={0.5}
          >
            {(donationStats?.percentage_difference ?? 0) >= 0
              ? `+${donationStats?.percentage_difference ?? 0}% from last month`
              : `${donationStats?.percentage_difference ?? 0}% from last month`}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Active Events
          </Typography>
          <Typography variant="h4" fontWeight="bold" mt={1} color="primary.main">
            {eventStats?.total_events ?? 0}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Hosted this month
          </Typography>
          <Typography
            variant="body2"
            fontWeight="bold"
            color={(eventStats?.difference ?? 0) >= 0 ? "success.main" : "error.main"}
            mt={0.5}
          >
            {(eventStats?.difference ?? 0) >= 0
              ? `+${eventStats?.difference ?? 0}% from last month`
              : `${eventStats?.difference ?? 0}% from last month`}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Donors
          </Typography>
          <Typography variant="h4" fontWeight="bold" mt={1} color="secondary.main">
            {donorStats?.total_donors ?? 0}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Joined this month
          </Typography>
          <Typography
            variant="body2"
            fontWeight="bold"
            color={(donorStats?.percentage_difference ?? 0) >= 0 ? "success.main" : "error.main"}
            mt={0.5}
          >
            {(donorStats?.percentage_difference ?? 0) >= 0
              ? `+${donorStats?.percentage_difference ?? 0}% from last month`
              : `${donorStats?.percentage_difference ?? 0}% from last month`}
          </Typography>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 2, boxShadow: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Volunteer Hours
          </Typography>
          <Typography variant="h4" fontWeight="bold" mt={1} color="warning.main">
            {540}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Logged this month
          </Typography>
          <Typography variant="body2" fontWeight="bold" color="success.main" mt={0.5}>
            +0% from last month
          </Typography>
        </Paper>
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          mt: 4,
        }}
      >
        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            boxShadow: 2,
            display: "flex",
            flexDirection: "column",
            height: { xs: "auto", md: "100%" },
          }}
        >
          <Typography variant="h6" gutterBottom>
            User Growth
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="users" stroke="#1976d2" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </Paper>

        <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            boxShadow: 2,
            display: "flex",
            flexDirection: "column",
            height: { xs: "auto", md: "100%" },
          }}
        >
          <Typography variant="h6" gutterBottom>
            Task Status
          </Typography>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {pieData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
