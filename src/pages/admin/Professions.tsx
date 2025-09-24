import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef, type GridRenderCellParams } from "@mui/x-data-grid";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

interface Profession {
  id: number;
  name: string;
  status: string;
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

const Professions = () => {
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Profession[]>([]);
  const [filteredRows, setFilteredRows] = useState<Profession[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [newProfession, setNewProfession] = useState("");
  const [selectedProfession, setSelectedProfession] = useState<Profession | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" }>(
    {
      open: false,
      message: "",
      severity: "success",
    }
  );

  useEffect(() => {
    fetchProfessions();
  }, []);

  const fetchProfessions = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/professions/`);
      const data: Profession[] = await response.json();
      setRows(data);
      setFilteredRows(data);
    } catch (error) {
      console.error("Failed to fetch professions:", error);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toLowerCase();
    setSearch(value);
    const filtered = rows.filter(
      (row) =>
        row.name.toLowerCase().includes(value) || row.status.toLowerCase().includes(value)
    );
    setFilteredRows(filtered);
  };

  const handleAddProfession = async () => {
    if (!newProfession.trim()) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/professions/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newProfession }),
      });
      if (response.ok) {
        setNewProfession("");
        setOpenModal(false);
        await fetchProfessions();
        setSnackbar({ open: true, message: "Profession added successfully", severity: "success" });
      } else {
        setSnackbar({ open: true, message: "Failed to add profession", severity: "error" });
      }
    } catch (error) {
      setSnackbar({ open: true, message: "Error creating profession", severity: "error" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/professions/${id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchProfessions();
        setSnackbar({ open: true, message: "Profession deleted", severity: "success" });
      } else {
        setSnackbar({ open: true, message: "Failed to delete", severity: "error" });
      }
    } catch (error) {
      setSnackbar({ open: true, message: "Error deleting profession", severity: "error" });
    }
  };

  const handleEdit = (profession: Profession) => {
    setSelectedProfession(profession);
    setNewProfession(profession.name);
    setEditModal(true);
  };

  const handleUpdate = async () => {
    if (!selectedProfession) return;
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/professions/${selectedProfession.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newProfession }),
        }
      );
      if (response.ok) {
        setEditModal(false);
        setSelectedProfession(null);
        setNewProfession("");
        await fetchProfessions();
        setSnackbar({ open: true, message: "Profession updated", severity: "success" });
      } else {
        setSnackbar({ open: true, message: "Failed to update", severity: "error" });
      }
    } catch (error) {
      setSnackbar({ open: true, message: "Error updating profession", severity: "error" });
    }
  };

  const columns: GridColDef[] = [
    {
      field: "counter",
      headerName: "#",
      width: 60,
      renderCell: (params) => params.api.getAllRowIds().indexOf(params.id) + 1,
    },
    { field: "name", headerName: "Profession Name", flex: 1.5 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      renderCell: (params: GridRenderCellParams) => (
        <StatusBadge active={params.value?.toLowerCase() === "active"} />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <>
          <IconButton color="primary" onClick={() => handleEdit(params.row)}>
            <EditIcon />
          </IconButton>
          <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
            <DeleteIcon />
          </IconButton>
        </>
      ),
    },
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
      <Sidebar />
      <Box
        sx={{
          bgcolor: "#f5f5f5",
          px: 2,
          py: 2,
          position: "absolute",
          top: 0,
          left: "260px",
          right: 0,
          minHeight: "100vh",
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" rowGap={2} mb={3} mt={4}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="h5" fontWeight="bold" color="black">
              Professions List
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
            <Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
              <TextField
                placeholder="Search by profession or status"
                value={search}
                onChange={handleSearch}
                fullWidth
                size="small"
                variant="outlined"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon/>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>

            <Button
              variant="contained"
              onClick={() => setOpenModal(true)}
              sx={{
                backgroundColor: "#003f8a",
                fontWeight: 600,
                py: 1,
                px: 3,
                textTransform: "none",
                borderRadius: 5,
                "&:hover": { backgroundColor: "#002e6b" },
              }}
            >
              <Box className="inline-flex items-center justify-center gap-2">
                <AddIcon />
                <Box>Add Profession</Box>
              </Box>
            </Button>
          </Box>
        </Box>

        <Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
          <DataGrid
            rows={filteredRows}
            columns={columns}
            paginationModel={{ pageSize: 10, page: 0 }}
            pageSizeOptions={[10]}
            getRowId={(row) => row.id}
            disableRowSelectionOnClick
            sx={{
              border: "none",
              fontSize: "0.9rem",
              "& .MuiDataGrid-columnHeaders": { backgroundColor: "#eef2fb", fontWeight: "bold" },
              "& .MuiDataGrid-row:hover": { backgroundColor: "#f9f9f9" },
              "& .MuiDataGrid-cell:focus": { outline: "none" },
            }}
          />
        </Paper>
      </Box>

      {/* Create Profession Modal */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Add Profession</DialogTitle>
        <DialogContent>
          <TextField
            label="Profession Name"
            fullWidth
            variant="outlined"
            value={newProfession}
            onChange={(e) => setNewProfession(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddProfession}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Profession Modal */}
      <Dialog open={editModal} onClose={() => setEditModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Edit Profession</DialogTitle>
        <DialogContent>
          <TextField
            label="Profession Name"
            fullWidth
            variant="outlined"
            value={newProfession}
            onChange={(e) => setNewProfession(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate}>
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Professions;
