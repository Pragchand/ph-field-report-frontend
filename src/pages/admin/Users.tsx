import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, IconButton, InputAdornment, Button, TextField } from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import PeopleIcon from '@mui/icons-material/People';
import EditIcon from "@mui/icons-material/Edit";

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    phone_number: string;
    region: string;
    city: string;
    created_at: string;
}

const Users = () => {
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState<User[]>([]);
    const [filteredRows, setFilteredRows] = useState<User[]>([]);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users/`);
                const data: User[] = await response.json();
                setRows(data);
                setFilteredRows(data);
            } catch (error) {
                console.error('Failed to fetch users:', error);
            }
        };

        fetchUsers();
    }, []);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.toLowerCase();
        setSearch(value);
        const filtered = rows.filter(
            (row) =>
                row.name.toLowerCase().includes(value) ||
                row.email.toLowerCase().includes(value) ||
                row.role.toLowerCase().includes(value) ||
                row.phone_number?.toLowerCase().includes(value) ||
                row.region?.toLowerCase().includes(value) ||
                row.city?.toLowerCase().includes(value)
        );
        setFilteredRows(filtered);
    };

    const columns: GridColDef[] = [
        {
            field: 'counter',
            headerName: '#',
            width: 60,
            renderCell: (params) =>
                params.api.getAllRowIds().indexOf(params.id) + 1,
        },
        { field: 'name', headerName: 'Name', flex: 1 },
        { field: 'email', headerName: 'Email', flex: 1.5 },
        { field: 'role', headerName: 'Role', flex: 1 },
        { field: 'phone_number', headerName: 'Phone', flex: 1 },
        { field: 'region', headerName: 'Region', flex: 1 },
        { field: 'city', headerName: 'City', flex: 1 },
        { field: 'area', headerName: 'Area', flex: 1 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 120,
            sortable: false,
            renderCell: (params) => (
                <Box>
                    <IconButton size="small" color="primary">
						<EditIcon />
					</IconButton>
                </Box>

            ),
        }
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
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    flexWrap="wrap"
                    rowGap={2}
                    mb={3}
                    mt={4}
                >
                    <Box display="flex" alignItems="center" gap={1} mb={{ xs: 2, sm: 0 }}>
                        <PeopleIcon color="primary" />
                        <Typography variant="h5" fontWeight="bold" color='black'>
                            Users List
                        </Typography>
                    </Box>

                    <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                        <Box width={{ xs: '100%', sm: '280px', md: '320px' }}>
                            <TextField
                                placeholder="Search by name, email, role, phone, country or city"
                                value={search}
                                onChange={handleSearch}
                                fullWidth
                                size="small"
                                variant="outlined"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                        <Button
                            variant="contained"
                            onClick={() =>
                                (window.location.href =
                                    "/users/new")
                            }
                            sx={{
                                backgroundColor: "#003f8a",
                                fontWeight: 600,
                                paddingY: 1,
                                paddingX: 3,
                                textTransform: "none",
                                borderRadius: 5,
                                "&:hover": {
                                    backgroundColor: "#002e6b",
                                },
                            }}
                        >
                            <Box className="inline-flex items-center justify-center gap-2">
                                <Box className="material-symbols-outlined">
                                    add
                                </Box>
                                <Box>New User</Box>
                            </Box>
                        </Button>
                    </Box>
                </Box>
                <Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
                    <DataGrid
                        rows={filteredRows}
                        columns={columns}
                        pageSize={10}
                        rowsPerPageOptions={[]}
                        getRowId={(row) => row.id}
                        disableRowSelectionOnClick
                        sx={{
                            border: 'none',
                            fontSize: '0.9rem',
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: '#eef2fb',
                                fontWeight: 'bold',
                            },
                            '& .MuiDataGrid-row:hover': {
                                backgroundColor: '#f9f9f9',
                            },
                            '& .MuiDataGrid-cell:focus': {
                                outline: 'none',
                            },
                        }}
                    />
                </Paper>
            </Box>
        </Box>
    );
};

export default Users;
