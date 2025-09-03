import React, { useEffect, useState } from "react";
import {
	Box,
	Typography,
	Paper,
	IconButton,
	InputAdornment,
	Button,
	TextField,
} from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import EditIcon from "@mui/icons-material/Edit";
import { AUTH_USER_KEY } from "../../constants/storageKeys";

interface Donor {
	id: number;
	name: string;
	email: string;
	phone: string;
	amount: number;
	purpose: string;
}

const Donors = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Donor[]>([]);
	const [filteredRows, setFilteredRows] = useState<Donor[]>([]);
	const [userRole, setUserRole] = useState<string>("");

	useEffect(() => {
		const fetchDonors = async () => {
			try {
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/donors/`
				);
				const data: Donor[] = await response.json();
				setRows(data);
				setFilteredRows(data);
				const role = localStorage.getItem(AUTH_USER_KEY);
				if (role) {
					setUserRole(role.toLowerCase());
				}
			} catch (error) {
				console.error("Failed to fetch donors:", error);
			}
		};

		fetchDonors();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.name.toLowerCase().includes(value) ||
				row.email.toLowerCase().includes(value) ||
				row.phone.toLowerCase().includes(value) ||
				row.purpose.toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const columns: GridColDef[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "name", headerName: "Name", flex: 1 },
		{ field: "email", headerName: "Email", flex: 1 },
		{ field: "phone", headerName: "Phone", flex: 1 },
		// { field: "amount", headerName: "Donation Amount", flex: 1 },
		// { field: "purpose", headerName: "Purpose", flex: 1 },
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: () => (
				<Box>
					<IconButton size="small" color="primary">
						<EditIcon />
					</IconButton>
				</Box>
			),
		},
	];

	return (
		<Box>
			<Box>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					rowGap={2}
					mb={3}
					mt={4}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<VolunteerActivismIcon color="primary" />
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Donors
						</Typography>
					</Box>

					<Box
						display="flex"
						alignItems="center"
						gap={2}
						flexWrap="wrap"
					>
						<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
							<TextField
								placeholder="Search donors..."
								value={search}
								onChange={handleSearch}
								fullWidth
								size="small"
								variant="outlined"
								slotProps={{
									input: {
										startAdornment: (
											<InputAdornment position="start">
												<Box className="material-symbols-outlined">
													search
												</Box>
											</InputAdornment>
										),
									},
								}}
							/>
						</Box>
						{userRole === "manager" && (
							<Button
								variant="contained"
								onClick={() =>
									(window.location.href = "/donors/new")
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
									<Box>New Donor</Box>
								</Box>
							</Button>
						)}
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
							"& .MuiDataGrid-columnHeaders": {
								backgroundColor: "#eef2fb",
								fontWeight: "bold",
							},
							"& .MuiDataGrid-row:hover": {
								backgroundColor: "#f9f9f9",
							},
							"& .MuiDataGrid-cell:focus": {
								outline: "none",
							},
						}}
					/>
				</Paper>
			</Box>
		</Box>
	);
};

export default Donors;
