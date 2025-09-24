import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  TextField,
  InputAdornment,
} from "@mui/material";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import toast from "react-hot-toast";

// Feedback type
export interface Feedback {
  id: number;
  start_date: string;
  end_date: string;
  attendees_estimate: number;
  amount: number;
  notes: string;
  status: "active" | "inactive";
  assignment_name?: string;
  event_name?: string;     
}

const StatusBadge = ({ active }: { active: boolean }) => {
  const label = active ? "Active" : "Inactive";
  const styles = active
    ? "bg-green-50 text-green-700 hover:bg-green-200"
    : "bg-red-50 text-red-700 hover:bg-red-200";

  return (
    <Typography
      fontWeight={600}
      fontSize={"0.75rem"}
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 capitalize transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent ${styles}`}
    >
      {label}
    </Typography>
  );
};

const EmployeeFeedbackList = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState<Feedback[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        if (!token) {
          toast.error("Token not found.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/employee-feedbacks/all`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch feedbacks");

        const data: Feedback[] = await res.json();
        setFeedbacks(data);
        setFilteredFeedbacks(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch feedbacks");
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearch(value);

    const filtered = feedbacks.filter(
      (f) =>
        f.notes.toLowerCase().includes(value) ||
        f.status.toLowerCase().includes(value) ||
        (f.assignment_name?.toLowerCase().includes(value) ?? false) ||
        (f.event_name?.toLowerCase().includes(value) ?? false)
    );

    setFilteredFeedbacks(filtered);
  };

  const toggleStatus = async (id: number) => {
    const fb = feedbacks.find((f) => f.id === id);
    if (!fb) return;

    const newStatus = fb.status === "active" ? "inactive" : "active";

    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        toast.error("Token not found.");
        return;
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/employee-feedbacks/${id}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      setFeedbacks((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f))
      );
      setFilteredFeedbacks((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f))
      );

      toast.success(`Status changed to ${newStatus}`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: "100%", mx: "auto", mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Employee Feedbacks
      </Typography>

      <Box mb={2}>
        <TextField
          placeholder="Search by notes, status, assignment or event..."
          value={search}
          onChange={handleSearch}
          fullWidth
          size="small"
          variant="outlined"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Box className="material-symbols-outlined">search</Box>
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Paper sx={{ borderRadius: 4 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#eef2fb" }}>
                <TableCell>S.No</TableCell>
                {/* <TableCell>Assignment</TableCell> */}
                <TableCell>Event</TableCell>
                <TableCell>Notes</TableCell>
                <TableCell>Amount ($)</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredFeedbacks.length > 0 ? (
                filteredFeedbacks.map((fb, index) => (
                  <TableRow key={fb.id} sx={{ "&:hover": { backgroundColor: "#f9f9f9" } }}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{fb.assignment_name}</TableCell>
                    {/* <TableCell>{fb.event_name}</TableCell> */}
                    <TableCell>{fb.notes}</TableCell>
                    <TableCell>{fb.amount.toFixed(2)}</TableCell>
                    <TableCell
                      sx={{ cursor: "pointer", userSelect: "none" }}
                      onClick={() => toggleStatus(fb.id)}
                    >
                      <StatusBadge active={fb.status === "active"} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No feedbacks found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default EmployeeFeedbackList;
