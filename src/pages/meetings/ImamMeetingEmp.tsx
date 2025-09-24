import React, { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { Typography } from "@mui/material";
import { Paper } from "@mui/material";
import { InputAdornment } from "@mui/material";
import { TextField } from "@mui/material";
import { Grid } from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import SearchIcon from "@mui/icons-material/Search";

interface ImamMeetingEmp {
	id: number;
	imam_id: number;
	meeting_date: string | null;
	notes?: string | null;
	manager_id?: number | null;
    created_at: string | null;
    imam?: {
		id: number;
		imam_name: string;
	};
    manager?: {
		id: number;
		name: string;
	};
}

const ImamMeetingEmp = () => {
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<ImamMeetingEmp[]>([]);
	const [filteredRows, setFilteredRows] = useState<ImamMeetingEmp[]>([]);

	useEffect(() => {
		const fetchImams = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/meetings/imams/employee`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);
				const data: ImamMeetingEmp[] = await response.json();
				const validData = data.filter(item => item.imam);

                setRows(validData);
                setFilteredRows(validData);
			} catch (error) {
				console.error("Failed to fetch imams:", error);
			}
		};

		fetchImams();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
			const value = e.target.value.toLowerCase();
			setSearch(value);
			const filtered = rows.filter(
				(row) =>
					(row.imam?.imam_name ?? "").toLowerCase().includes(value) ||
		            (row.meeting_date ?? "").toLowerCase().includes(value) 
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
		{
            field: "imam_name",
            headerName: "Imam Name",
            flex: 1,
            renderCell: (params) => params?.row?.imam?.imam_name || "—"

        },
		{
            field: "manager_name",
            headerName: "Manager Name",
            flex: 1,
            renderCell: (params) => params?.row?.manager?.name || "—",
        },
		{ field: "notes", headerName: "Notes", flex: 1 },
		{ field: "meeting_date", headerName: "Meeting Date", flex: 1 },
		{ field: "created_at", headerName: "Assign_Date", flex: 1 },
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
					my={3}
				>
					<Typography variant="h5" fontWeight="bold" color="black">
						Imam Meetings
					</Typography>
				</Box>
				<Grid container spacing={2} mb={4}>
					<Grid size={8}>
						<TextField
							placeholder="Search ..."
							value={search}
							onChange={handleSearch}
							fullWidth
							size="small"
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<SearchIcon />
										</InputAdornment>
									),
								},
							}}
						/>
					</Grid>
				</Grid>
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

export default ImamMeetingEmp;
