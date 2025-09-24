import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from '@mui/icons-material/Search';

interface RamadanEvent {
	id: number;
	date: string;
	venue: string;
	sponsor: string;
	participants: number;
	target_amount: number;
	raised_amount: number;
	notes: string;
}

const IftarFundraising = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<RamadanEvent[]>([]);
	const [filteredRows, setFilteredRows] = useState<RamadanEvent[]>([]);

	useEffect(() => {
		const fetchEvents = async () => {
			try {
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/ramadan/iftar`
				);
				const data: RamadanEvent[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error(
					"Failed to fetch Iftari Fundraising events:",
					error
				);
			}
		};

		fetchEvents();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.venue.toLowerCase().includes(value) ||
				row.sponsor.toLowerCase().includes(value) ||
				row.notes?.toLowerCase().includes(value)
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
		{ field: "date", headerName: "Date", flex: 1 },
		{ field: "venue", headerName: "Venue", flex: 1 },
		{ field: "sponsor", headerName: "Sponsor", flex: 1 },
		{ field: "participants", headerName: "Participants", flex: 1 },
		{ field: "target_amount", headerName: "Target", flex: 1 },
		{ field: "raised_amount", headerName: "Raised", flex: 1 },
		{ field: "notes", headerName: "Notes", flex: 1 },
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
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<FastfoodIcon color="primary" />
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Iftari Fundraising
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
								placeholder="Search by venue, sponsor or notes"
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

export default IftarFundraising;
