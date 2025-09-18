import { useEffect, useState } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Chip,
  TextField,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Button,
} from "@mui/material";
import { Visibility, Add, Search } from "@mui/icons-material";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";

// Types
// type Task = {
//   id: number;
//   title: string;
//   category: string;
//   status: "Pending" | "In progress" | "Completed";
//   priority: "Low" | "Medium" | "High";
//   assignedTo: string;
//   dueDate: string;
// };

type Event = {
  id: number;
  region: string;
  assignedTo: string;
  eventsCount: number;
  expectedPerPerson: number;
  expectedTotal: number;
  status: "Active" | "Planning" | "Completed";
};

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

  const [events, setEvents] = useState<Event[]>([]);

  // const [taskSearch, setTaskSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");

  // const [tasks] = useState<Task[]>([
  //   {
  //     id: 1,
  //     title: "Fundraising Dinner – South Region",
  //     category: "Fundraising",
  //     status: "In progress",
  //     priority: "High",
  //     assignedTo: "Mark Manager",
  //     dueDate: "2024-01-15",
  //   },
  //   {
  //     id: 2,
  //     title: "Masjid Outreach – Northeast",
  //     category: "Masajid",
  //     status: "Pending",
  //     priority: "Medium",
  //     assignedTo: "Tracy Grimes",
  //     dueDate: "2024-01-20",
  //   },
  //   {
  //     id: 3,
  //     title: "Zakah Collection Drive",
  //     category: "Masajid",
  //     status: "Completed",
  //     priority: "High",
  //     assignedTo: "Ahmad Hassan",
  //     dueDate: "2024-01-10",
  //   },
  // ]);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const fetchStats = async () => {
      try {
        const donationRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/donation_stats`,
          { headers }
        );
        setDonationStats(donationRes.data);

        const eventRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/events/event_stats`,
          { headers }
        );
        setEventStats(eventRes.data);

        const donorRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/donors/donor_stats`,
          { headers }
        );
        setDonorStats(donorRes.data);

        const fundraisingRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/events/fundraising_events`,
          { headers }
        );
        const eventsArray = Array.isArray(fundraisingRes.data)
          ? fundraisingRes.data
          : [];

        const mappedEvents: Event[] = eventsArray.map((ev: any) => ({
          id: ev.event_id,
          region: ev.region?.region_name ?? "-",
          assignedTo: ev.assignments?.[0]?.manager?.name ?? "-",
          eventsCount: ev.num_events_or_people,
          expectedPerPerson: ev.expected_amount_per_unit,
          expectedTotal: ev.total_expected_amount,
          status: ev.status ?? "Planning",
        }));

        setEvents(mappedEvents);
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  // const filteredTasks = tasks.filter(
  //   (task) =>
  //     task.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
  //     task.assignedTo.toLowerCase().includes(taskSearch.toLowerCase()) ||
  //     task.category.toLowerCase().includes(taskSearch.toLowerCase()) ||
  //     task.status.toLowerCase().includes(taskSearch.toLowerCase())
  // );

  const filteredEvents = events.filter(
    (event) =>
      event.region.toLowerCase().includes(eventSearch.toLowerCase()) ||
      event.assignedTo.toLowerCase().includes(eventSearch.toLowerCase()) ||
      event.status.toLowerCase().includes(eventSearch.toLowerCase())
  );

  return (
    <Box p={2}>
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
          // gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          mt: 4,
        }}
      >
        {/* <Paper
          sx={{
            p: 3,
            borderRadius: 2,
            boxShadow: 2,
            display: "flex",
            flexDirection: "column",
            height: { xs: "auto", md: "100%" },
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h6">Task List</Typography>
            <Button variant="contained" color="success" startIcon={<Add />}>
              New Task
            </Button>
          </Box>
          <Box display="flex" alignItems="center" gap={1} mb={3}>
            <Search fontSize="small" />
            <TextField
              size="small"
              fullWidth
              placeholder="Search tasks..."
              value={taskSearch}
              onChange={(e) => setTaskSearch(e.target.value)}
            />
          </Box>
          <Box
            display="flex"
            flexDirection="column"
            gap={2}
            flexGrow={1}
            sx={{ maxHeight: 400, overflowY: "auto" }}
          >
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <Paper
                  key={task.id}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography fontWeight="bold">{task.title}</Typography>
                    <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                      <Chip label={task.category} size="small" />
                      <Chip
                        label={task.status}
                        color={
                          task.status === "Completed"
                            ? "success"
                            : task.status === "In progress"
                            ? "info"
                            : "warning"
                        }
                        size="small"
                      />
                      <Chip
                        label={task.priority}
                        color={
                          task.priority === "High"
                            ? "error"
                            : task.priority === "Medium"
                            ? "warning"
                            : "default"
                        }
                        size="small"
                      />
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mt={1}
                    >
                      Assigned to: {task.assignedTo} · Due: {task.dueDate}
                    </Typography>
                  </Box>
                  <IconButton>
                    <Visibility />
                  </IconButton>
                </Paper>
              ))
            ) : (
              <Typography
                variant="body1"
                color="text.secondary"
                textAlign="center"
                mt={4}
              >
                No tasks found.
              </Typography>
            )}
          </Box>
        </Paper> */}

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
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h6">Fundraising Events List</Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<Add />}
              onClick={() =>
                (window.location.href = "/fundraising/events/new")
              }
            >
              Create Event
            </Button>
          </Box>
          <Box display="flex" alignItems="center" gap={1} mb={3}>
            <Search fontSize="small" />
            <TextField
              size="small"
              fullWidth
              placeholder="Search events..."
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
            />
          </Box>
          <TableContainer sx={{ flexGrow: 1, overflowX: "auto" }}>
            {filteredEvents.length > 0 ? (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>Region</TableCell>
                    <TableCell>Assigned To</TableCell>
                    <TableCell># of Events</TableCell>
                    <TableCell>Expected / Person</TableCell>
                    <TableCell>Expected Total</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredEvents.map((event, index) => (
                    <TableRow key={event.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{event.region}</TableCell>
                      <TableCell>{event.assignedTo}</TableCell>
                      <TableCell>{event.eventsCount}</TableCell>
                      <TableCell>{event.expectedPerPerson}</TableCell>
                      <TableCell>{event.expectedTotal}</TableCell>
                      <TableCell>
                        <Chip
                          label={event.status}
                          color={
                            event.status === "Active"
                              ? "success"
                              : event.status === "Planning"
                              ? "info"
                              : "default"
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton>
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: 200,
                  border: "1px dashed #ccc",
                  borderRadius: 1,
                  mt: 2,
                }}
              >
                <Typography variant="h6" color="text.secondary">
                  No events found.
                </Typography>
              </Box>
            )}
          </TableContainer>
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
