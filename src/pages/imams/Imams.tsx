import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box } from "@mui/material";
import { Typography } from "@mui/material";
import { Paper } from "@mui/material";
import { IconButton } from "@mui/material";
import { InputAdornment } from "@mui/material";
import { TextField } from "@mui/material";
import { Grid } from "@mui/material";
import { MenuItem } from "@mui/material";
import { Chip } from "@mui/material";
import { Menu } from "@mui/material";
import { Dialog } from "@mui/material";
import { DialogTitle } from "@mui/material";
import { DialogContent } from "@mui/material";
import { DialogActions } from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import toast from "react-hot-toast";
import AddIcon from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
interface Imam {
	id: number;
	imam_name: string;
	email_address?: string | null;
	phone_number?: string | null;
	region_id?: number | null;
	status?: boolean;
	created_at?: string;
}

const Imams = () => {
	const navigate = useNavigate();

	const [search, setSearch] = useState("");
	const [rows, setRows] = useState<Imam[]>([]);
	const [filteredRows, setFilteredRows] = useState<Imam[]>([]);
	const [statusFilter, setStatusFilter] = useState("");

	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [selectedImamId, setSelectedImamId] = useState<number | null>(null);

	const [openModal, setOpenModal] = useState(false);
	const [reachoutDate, setReachoutDate] = useState("");
	const [reachoutAmount, setReachoutAmount] = useState("");

	const handleMenuClick = (
		event: React.MouseEvent<HTMLElement>,
		id: number
	) => {
		setAnchorEl(event.currentTarget);
		setSelectedImamId(id);
	};

	const handleMenuClose = () => {
		setAnchorEl(null);
		// setSelectedImamId(null);
	};

	const handleOpenModal = (imamId: number) => {
		setSelectedImamId(imamId);
		setOpenModal(true);
	};

	const handleCloseModal = () => {
		setOpenModal(false);
		setReachoutDate("");
		setReachoutAmount("");
		setSelectedImamId(null);
	};

	const handleSaveReachout = async () => {
		if (!selectedImamId) return;
		console.log("Reachout for Imam ID:", selectedImamId, {
			reach_date: reachoutDate,
			amount: reachoutAmount,
			imam_id: selectedImamId,
		});
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			const res = await fetch(
				`${import.meta.env.VITE_API_URL}/api/imams/${selectedImamId}`,
				{
					method: "PUT",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify({
						imam_id: selectedImamId,
						reach_date: reachoutDate,
						amount: reachoutAmount,
					}),
				}
			);
			console.log("Response status:", res.status);

			if (!res.ok) {
				throw new Error("Failed to add reachout");
			}

			// const data = await res.json();
			toast.success(" Imam reachout added successfully:");
		} catch (err) {
			console.error(" Error add reachout:", err);
		} finally {
			handleCloseModal();
		}
	};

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
					`${import.meta.env.VITE_API_URL}/api/imams`,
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

				const data: Imam[] = await response.json();
				setRows(data);
				setFilteredRows(data);
			} catch (error) {
				console.error("Failed to fetch imam list:", error);
			}
		};

		fetchImams();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				row.imam_name.toLowerCase().includes(value) ||
				(row.phone_number ?? "").toLowerCase().includes(value) ||
				(row.email_address ?? "").toLowerCase().includes(value)
		);
		setFilteredRows(filtered);
	};

	const handleStatusChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const value = event.target.value;
		setStatusFilter(value);

		const filtered = rows.filter((row) => {
			const isMatch =
				row.imam_name.toLowerCase().includes(search.toLowerCase()) ||
				(row.phone_number ?? "")
					.toLowerCase()
					.includes(search.toLowerCase()) ||
				(row.email_address ?? "")
					.toLowerCase()
					.includes(search.toLowerCase());

			if (value === "active") {
				return isMatch && row.status;
			}
			if (value === "inactive") {
				return isMatch && !row.status;
			}
			return isMatch;
		});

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
		{ field: "imam_name", headerName: "Imam Name", flex: 1 },
		{ field: "email_address", headerName: "Email Address", flex: 1.5 },
		{ field: "phone_number", headerName: "Phone Number", flex: 1.2 },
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
							selectedImamId === params.row.id
						}
						onClose={handleMenuClose}
					>
						<MenuItem
							onClick={() => {
								navigate(`/imams/detail/${params.row.id}`);
								handleMenuClose();
							}}
						>
							Edit
						</MenuItem>
						<MenuItem
							onClick={() => 
								handleOpenModal(params.row.id)
							}
						>
							Reach Outs
						</MenuItem>
						<MenuItem
							onClick={() => {
								handleMenuClose();
							}}
						>
							Meetings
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
					p: 2,
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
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
						Imams List
					</Typography>

					<Button
						variant="contained"
						onClick={() => navigate("/imams/new")}
						sx={{
							backgroundColor: "#003f8a",
							fontWeight: 600,
							px: 3,
							py: 1,
							textTransform: "none",
							borderRadius: 5,
							"&:hover": {
								backgroundColor: "#002e6b",
							},
						}}
					>
						<Box className="inline-flex items-center justify-center gap-2">
							<AddIcon />
							<Box>New Imam</Box>
						</Box>
					</Button>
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
					<Grid size={2}>
						<TextField
							select
							id="status"
							label="Filter by Status"
							placeholder="Select Status"
							fullWidth
							size="small"
							value={statusFilter}
							onChange={handleStatusChange}
						>
							<MenuItem value="">All</MenuItem>
							<MenuItem value="active">Active</MenuItem>
							<MenuItem value="inactive">Inactive</MenuItem>
						</TextField>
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
			<Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
				<DialogTitle>Reach Out</DialogTitle>
				<DialogContent dividers>
					<Box display="flex" flexDirection="column" gap={2} mt={1}>
						<TextField
							label="Date"
							type="date"
							value={reachoutDate}
							onChange={(e) => setReachoutDate(e.target.value)}
							InputLabelProps={{ shrink: true }}
							fullWidth
						/>
						<TextField
							label="Amount"
							type="number"
							value={reachoutAmount}
							onChange={(e) => setReachoutAmount(e.target.value)}
							fullWidth
							InputProps={{
								startAdornment: <InputAdornment position="start">$</InputAdornment>,
							}}
						/>
					</Box>
				</DialogContent>
				<DialogActions>
					<Button 
						onClick={handleCloseModal}
						sx={{
                                backgroundColor: "#e9ecef",
                                color: "#003f8a",
                                fontWeight: 600,
                                paddingY: 1,
                                paddingX: 3,
                                textTransform: "none",
                                borderRadius: 5,
                                "&:hover": {
                                    backgroundColor: "#ced4da",
                                },
                            }}
					>
						Cancel
					</Button>
					<Button 
						onClick={() => {
							handleSaveReachout();
							handleCloseModal();
						}}
						variant="contained"
						disabled={!selectedImamId}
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
						Save
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default Imams;
