import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import { AUTH_USER_KEY } from "../../constants/storageKeys";
import ModalView from "./DonorViewModal";
import AddIcon from '@mui/icons-material/Add';
import { Link as RouterLink } from "react-router-dom";
import SearchIcon from '@mui/icons-material/Search';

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

export interface Donor {
  id: number;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state_id?: number | null;
  region_id?: number | null;
  bio?: string;
  profile_image?: string | null;
  is_active?: boolean;
  profession_id?: number | null;
}

export interface Profession {
  id: number;
  name: string;
}

const Donors = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Donor[]>([]);
  const [filteredRows, setFilteredRows] = useState<Donor[]>([]);
  const [professions, setProfessions] = useState<Profession[]>([]);
  const [userRole, setUserRole] = useState<string>("");
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [openViewModal, setOpenViewModal] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/donors/`);
        if (!res.ok) throw new Error("Failed to fetch donors");
        const data: Donor[] = await res.json();
        setRows(data);
        setFilteredRows(data);

        const role = localStorage.getItem(AUTH_USER_KEY);
        if (role) setUserRole(role.toLowerCase());
      } catch (err) {
        console.error(err);
      }
    };

    const fetchProfessions = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/professions`);
        if (!res.ok) throw new Error("Failed to fetch professions");
        const data: Profession[] = await res.json();
        setProfessions(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDonors();
    fetchProfessions();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearch(value);
    const filtered = rows.filter(
      (row) =>
        row.name.toLowerCase().includes(value) ||
        row.email.toLowerCase().includes(value)
    );
    setFilteredRows(filtered);
  };

  const getProfessionName = (id?: number | null) => {
    if (!id) return "N/A";
    const profession = professions.find((p) => p.id === id);
    return profession ? profession.name : "N/A";
  };

  const handleView = async (donorId: number) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/donors/${donorId}`
      );
      if (!res.ok) throw new Error("Failed to fetch donor");
      const data: Donor = await res.json();
      setSelectedDonor(data);
      setOpenViewModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (donorId: number) => {
    navigate(`/donors/${donorId}/edit`);
  };

  return (
    <Box>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        rowGap={2}
        mt={4}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="h5" fontWeight="bold">
            Donors
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
            <TextField
              placeholder="Search donors..."
              value={search}
              onChange={handleSearch}
              fullWidth
              size="small"
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon/>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {userRole === "manager" && (
            <Button
              component={RouterLink}
              to="/users/new"
              variant="contained"
              sx={{
                backgroundColor: "#003f8a",
                fontWeight: 600,
                paddingY: 1,
                paddingX: 3,
                textTransform: "none",
                borderRadius: 5,
                "&:hover": { backgroundColor: "#002e6b" },
              }}
            >
              <Box className="inline-flex items-center justify-center gap-2">
                <AddIcon/>
                <Box>New Donor</Box>
              </Box>
            </Button>
          )}
        </Box>
      </Box>

      {/* Table */}
      <Paper
        elevation={1}
        sx={{ borderRadius: 2, width: "100%", mt: 3, overflowX: "auto" }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#eef2fb" }}>
                <TableCell>#</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Profession</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>City</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row, index) => (
                  <TableRow
                    key={row.id}
                    sx={{ "&:hover": { backgroundColor: "#f9f9f9" } }}
                  >
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{getProfessionName(row.profession_id)}</TableCell>
                    <TableCell>{row.phone || "N/A"}</TableCell>
                    <TableCell>{row.city || "N/A"}</TableCell>
                    <TableCell>
                      <StatusBadge active={!!row.is_active} />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleView(row.id)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                      {userRole === "manager" && (
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleEdit(row.id)}
                        >
                          <EditIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No donors found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* View Donor Modal */}
      <ModalView
        open={openViewModal}
        onClose={() => setOpenViewModal(false)}
        donor={selectedDonor}
      />
    </Box>
  );
};

export default Donors;
