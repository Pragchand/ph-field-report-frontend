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
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";

interface DonationBoxes {
	box_location: string;
	date: string; // Date picker here
	contact_person: string;
	contact: string;
	assigned_to: string;
}

const DonationBoxes = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<DonationBoxes[]>([]);
	const [filteredRows, setFilteredRows] = useState<DonationBoxes[]>([]);

	useEffect(() => {
		const fetchDonationBoxes = async () => {
			try {
				const response = await fetch(
					`${
						import.meta.env.VITE_API_URL
					}/api/fundraising/donations/boxes`
				);
				const data: DonationBoxes[] = await response.json();

				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch donation boxes list:", error);
			}
		};

		fetchDonationBoxes();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.box_location.toLowerCase().includes(value) ||
				row.contact_person.toLowerCase().includes(value) ||
				row.contact.toLowerCase().includes(value)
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
		{ field: "box_location", headerName: "Box Location", flex: 1 },
		{ field: "date", headerName: "Date", flex: 1.5 },
		{ field: "address", headerName: "Address", flex: 1 },
		{ field: "contact_person", headerName: "Contact person", flex: 1 },
		{ field: "contact", headerName: "Contact", flex: 1 },
		{ field: "assigned_to", headerName: "Assigned To", flex: 1 },
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => (
				<Box>
					<IconButton
						size="small"
						color="primary"
						onClick={() =>
							(window.location.href = `/fundraising/donations/boxes/${params.row.id}`)
						}
					>
						<span className="material-symbols-outlined">edit</span>
					</IconButton>
				</Box>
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
					left: "240px",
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
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<Box className="material-symbols-outlined">box</Box>
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Donation Boxes List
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
								placeholder="Search ..."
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

						<Button
							variant="contained"
							onClick={() =>
								(window.location.href =
									"/fundraising/donations/boxes/new")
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
								<Box>New Donation Box</Box>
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

export default DonationBoxes;
