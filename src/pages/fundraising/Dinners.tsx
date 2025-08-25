// import React, { useEffect, useState } from "react";
// import {
// 	Box,
// 	Typography,
// 	Paper,
// 	IconButton,
// 	InputAdornment,
// 	Button,
// 	TextField,
// } from "@mui/material";
// import Sidebar from "../../layout/Sidebar";
// import { DataGrid, type GridColDef } from "@mui/x-data-grid";
// import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
// import axios from "axios";
// import toast from "react-hot-toast";

// const Dinners = () => {
// 	const [search, setSearch] = useState("");
// 	const [rows, setRows] = useState<any[]>([]);
// 	const [filteredRows, setFilteredRows] = useState<any[]>([]);

// 	useEffect(() => {
// 		const fetchDinnerEvents = async () => {
// 			try {
// 				const token = localStorage.getItem(AUTH_TOKEN_KEY);
// 				if (!token) {
// 					localStorage.clear();
// 					window.location.href = "/";
// 					return;
// 				}

// 				const response = await axios.get(
// 					`${import.meta.env.VITE_API_URL}/api/events/dinners`,
// 					{
// 						headers: {
// 							Authorization: `Bearer ${token}`,
// 						},
// 					}
// 				);

// 				const data = response.data.map((event: any) => ({
// 					...event,
// 					id: event.event_id,
// 					venue: event.event_details?.venue || "N/A",
// 					assigned_manager:
// 						event.assignments[0]?.manager?.name || "Unassigned",
// 					region_name: event.region?.region_name || "N/A",
// 				}));

// 				setRows(data);
// 				setFilteredRows(data);
// 			} catch (error: any) {
// 				console.error("Failed to fetch dinner events list:", error);
// 				toast.error("Failed to fetch dinner events.");
// 			}
// 		};

// 		fetchDinnerEvents();
// 	}, []);

// 	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
// 		const value = e.target.value.toLowerCase();
// 		setSearch(value);
// 		const filtered = rows.filter(
// 			(row) =>
// 				row.region_name.toLowerCase().includes(value) ||
// 				row.assigned_manager.toLowerCase().includes(value) ||
// 				(row.notes && row.notes.toLowerCase().includes(value)) ||
// 				(row.venue && row.venue.toLowerCase().includes(value))
// 		);
// 		setFilteredRows(filtered);
// 	};

// 	const columns: GridColDef[] = [
// 		{
// 			field: "counter",
// 			headerName: "#",
// 			width: 60,
// 			renderCell: (params) =>
// 				params.api.getAllRowIds().indexOf(params.id) + 1,
// 		},
// 		{ field: "region_name", headerName: "Region", flex: 1.5 },
// 		{ field: "assigned_manager", headerName: "Assigned To", flex: 1.5 },
// 		{ field: "num_events_or_people", headerName: "# of Dinners", flex: 1 },
// 		{
// 			field: "expected_amount_per_unit",
// 			headerName: "Expected Amount per Person",
// 			flex: 1.5,
// 		},
// 		{
// 			field: "total_expected_amount",
// 			headerName: "Expected Total Amount",
// 			flex: 1,
// 		},
// 		{ field: "actual_amount_raised", headerName: "Amount Raised", flex: 1 },
// 		{
// 			field: "actions",
// 			headerName: "Actions",
// 			width: 120,
// 			sortable: false,
// 			renderCell: (params) => (
// 				<Box>
// 					<IconButton
// 						size="small"
// 						color="primary"
// 						onClick={() =>
// 							(window.location.href = `/fundraising/dinners/${params.row.id}`)
// 						}
// 					>
// 						<span className="material-symbols-outlined">visibility</span>
// 					</IconButton>
// 				</Box>
// 			),
// 		},
// 	];

// 	return (
// 		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
// 			<Sidebar />
// 			<Box
// 				sx={{
// 					bgcolor: "#f5f5f5",
// 					px: 2,
// 					py: 2,
// 					position: "absolute",
// 					top: 0,
// 					left: "260px",
// 					right: 0,
// 					minHeight: "100vh",
// 				}}
// 			>
// 				<Box
// 					display="flex"
// 					justifyContent="space-between"
// 					alignItems="center"
// 					flexWrap="wrap"
// 					my={3}
// 				>
// 					<Box
// 						display="flex"
// 						alignItems="center"
// 						gap={1}
// 						mb={{ xs: 2, sm: 0 }}
// 					>
// 						<Typography
// 							variant="h5"
// 							fontWeight="bold"
// 							color="black"
// 						>
// 							Dinner Events List
// 						</Typography>
// 					</Box>

// 					<Box
// 						display="flex"
// 						alignItems="center"
// 						gap={2}
// 						flexWrap="wrap"
// 					>
// 						<Box width={{ xs: "100%", sm: "280px", md: "320px" }}>
// 							<TextField
// 								placeholder="Search ..."
// 								value={search}
// 								onChange={handleSearch}
// 								fullWidth
// 								size="small"
// 								variant="outlined"
// 								slotProps={{
// 									input: {
// 										startAdornment: (
// 											<InputAdornment position="start">
// 												<Box className="material-symbols-outlined">
// 													search
// 												</Box>
// 											</InputAdornment>
// 										),
// 									},
// 								}}
// 							/>
// 						</Box>

// 						<Button
// 							variant="contained"
// 							onClick={() =>
// 								(window.location.href =
// 									"/fundraising/dinners/new")
// 							}
// 							sx={{
// 								backgroundColor: "#003f8a",
// 								fontWeight: 600,
// 								paddingY: 1,
// 								paddingX: 3,
// 								textTransform: "none",
// 								borderRadius: 5,
// 								"&:hover": {
// 									backgroundColor: "#002e6b",
// 								},
// 							}}
// 						>
// 							<Box className="inline-flex items-center justify-center gap-2">
// 								<Box className="material-symbols-outlined">
// 									add
// 								</Box>
// 								<Box>New Dinner</Box>
// 							</Box>
// 						</Button>
// 					</Box>
// 				</Box>
// 				<Paper elevation={1} sx={{ height: 530, borderRadius: 2 }}>
// 					<DataGrid
// 						rows={filteredRows}
// 						columns={columns}
// 						pageSize={10}
// 						rowsPerPageOptions={[]}
// 						getRowId={(row) => row.id}
// 						disableRowSelectionOnClick
// 						sx={{
// 							border: "none",
// 							fontSize: "0.9rem",
// 							"& .MuiDataGrid-columnHeaders": {
// 								backgroundColor: "#eef2fb",
// 								fontWeight: "bold",
// 							},
// 							"& .MuiDataGrid-row:hover": {
// 								backgroundColor: "#f9f9f9",
// 							},
// 							"& .MuiDataGrid-cell:focus": {
// 								outline: "none",
// 							},
// 						}}
// 					/>
// 				</Paper>
// 			</Box>
// 		</Box>
// 	);
// };

// export default Dinners;

import EventsList from "./EventsList";

const Dinners = () => {
	return (
		<EventsList
			event_type_name="Dinner"
			event_type_slug="fundraising-dinner"
			// add_button_text="New Dinner"
			num_events_label="# of Dinners"
			amount_per_unit_label="Expected Amount per Person"
		/>
	);
};

export default Dinners;
