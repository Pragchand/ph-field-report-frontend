import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import MenuItem from "@mui/material/MenuItem";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface GroupMember {
	id: number;
	individual_id: number;
	group_id: number;
}

interface Group {
	id: number;
	group_name: string;
	members: GroupMember[];
	status: boolean;
	created_at: string;
	updated_at: string;
}

const Groups = () => {
	const navigate = useNavigate();
	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Group[]>([]);
	const [filteredRows, setFilteredRows] = useState<Group[]>([]);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);

	const handleMenuClick = (
		event: React.MouseEvent<HTMLElement>,
		id: number
	) => {
		setAnchorEl(event.currentTarget);
		setSelectedGroupId(id);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		setSelectedGroupId(null);
	};

	useEffect(() => {
		const fetchGroups = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}

				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/groups`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);

				if (!response.ok) {
					throw new Error(`HTTP error! status: ${response.status}`);
				}

				const data: Group[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch groups list:", error);
			}
		};

		fetchGroups();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter((row) =>
			row.group_name.toLowerCase().includes(value)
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
		{ field: "group_name", headerName: "Group Name", flex: 1.5 },
		{
			field: "member_count",
			headerName: "Members",
			flex: 1,
			// valueGetter: (params) => params.row.members.length,
			renderCell: (params) => (
				<Box sx={{ fontWeight: "bold" }}>
					{params.row.members.length}
				</Box>
			),
		},
		{
			field: "status",
			headerName: "Status",
			flex: 0.8,
			renderCell: (params) => {
				const status = params.value;
				const color = status ? "success" : "error";
				const label = status ? "Active" : "Inactive";
				return (
					<Chip
						label={label}
						color={color}
						size="small"
						sx={{ fontWeight: 600 }}
					/>
				);
			},
		},
		{
			field: "actions",
			headerName: "Actions",
			width: 120,
			sortable: false,
			renderCell: (params) => (
				<Box>
					<IconButton
						aria-label="more"
						onClick={(e) => handleMenuClick(e, params.row.id)}
					>
						<MoreVertIcon />
					</IconButton>
					<Menu
						anchorEl={anchorEl}
						open={
							Boolean(anchorEl) &&
							selectedGroupId === params.row.id
						}
						onClose={handleMenuClose}
					>
						<MenuItem
							onClick={() => {
								navigate(`/groups/${params.row.id}`);
								handleMenuClose();
							}}
						>
							Edit
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Deactivate
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Reach Out
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Meeting
						</MenuItem>
					</Menu>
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
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
					minHeight: "100vh",
					p: 2,
				}}
			>
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					my={3}
				>
					<Box
						display="flex"
						alignItems="center"
						gap={1}
						mb={{ xs: 2, sm: 0 }}
					>
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Groups List
						</Typography>
					</Box>

					<Box>
						<Button
							variant="contained"
							onClick={() => navigate("/groups/new")}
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
								<AddIcon />
								<Box>New Group</Box>
							</Box>
						</Button>
					</Box>
				</Box>
				<Grid container spacing={2} mb={4}>
					<Grid size={12}>
						<TextField
							placeholder="Search by Group Name..."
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

export default Groups;
