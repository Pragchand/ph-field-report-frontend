import { useEffect, useState, useMemo } from "react";
import { Link as RouterLink } from 'react-router-dom';
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import AddIcon from '@mui/icons-material/Add';
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from "@mui/icons-material/Search";
import { format } from "date-fns";

interface User {
	id: number;
	name: string;
	email: string;
	role: string;
	phone_number?: string;
	avatar_url?: string;
	region_name?: string;
	city?: string;
	area?: string;
	manager_name?: string;
	created_at: string;
}

const RoleBadge = ({ role }: { role: string }) => {
	const formatted =
		role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

	let roleStyles = "";

	switch (role.toLowerCase()) {
		case "admin":
			roleStyles = "bg-red-50 text-red-700 hover:bg-red-200";
			break;
		case "manager":
			roleStyles = "bg-blue-50 text-blue-700 hover:bg-blue-200";
			break;
		case "employee":
			roleStyles = "bg-green-50 text-green-700 hover:bg-green-200";
			break;
		case "volunteer":
			roleStyles = "bg-yellow-50 text-yellow-700 hover:bg-yellow-200";
			break;
		default:
			roleStyles = "bg-gray-100 text-gray-600 hover:bg-gray-200";
	}

	return (
		<Typography
			fontWeight={600}
			fontSize={"0.75rem"}
			className={`inline-flex items-center rounded-full border px-2.5 py-0.5 capitalize transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent ${roleStyles}`}
		>
			{formatted}
		</Typography>
	);
};

const Users = () => {
	const [search, setSearch] = useState("");
	const [users, setUsers] = useState<User[]>([]);
	const [roleFilter, setRoleFilter] = useState("");
	const [regionFilter, setRegionFilter] = useState("");
	const [open, setOpen] = useState(false);
	const [selectedUser, setSelectedUser] = useState<User | null>(null);

	const handleView = (user: User) => {
		setSelectedUser(user);
		setOpen(true);
	};


	useEffect(() => {
		const fetchUsers = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/users/`,
					{
						headers: { Authorization: `Bearer ${token}` },
					}
				);
				if (!response.ok) throw new Error("Failed to fetch users");
				const data = await response.json();
				setUsers(data);
			} catch (err) {
				console.error(err);
			}
		};

		fetchUsers();
	}, []);

	const filteredRows = useMemo(() => {
		const q = search.toLowerCase();

		return users.filter((row) => {
			const formattedRole =
				row.role.charAt(0).toUpperCase() +
				row.role.slice(1).toLowerCase();

			const matchesSearch =
				row.name?.toLowerCase().includes(q) ||
				row.email?.toLowerCase().includes(q) ||
				row.phone_number?.toLowerCase().includes(q) ||
				row.region_name?.toLowerCase().includes(q) ||
				row.manager_name?.toLowerCase().includes(q) ||
				row.city?.toLowerCase().includes(q) ||
				row.area?.toLowerCase().includes(q) ||
				row.role?.toLowerCase().includes(q) ||
				formattedRole.toLowerCase().includes(q);

			const matchesRole =
				!roleFilter ||
				row.role.toLowerCase() === roleFilter.toLowerCase();

			const matchesRegion =
				!regionFilter ||
				row.region_name?.toLowerCase() === regionFilter.toLowerCase();

			return matchesSearch && matchesRole && matchesRegion;
		});
	}, [search, users, roleFilter, regionFilter]);

	const columns: GridColDef[] = [
		{
			field: "counter",
			headerName: "#",
			width: 60,
			renderCell: (params) =>
				params.api.getAllRowIds().indexOf(params.id) + 1,
		},
		{ field: "name", headerName: "Name", flex: 1 },
		{ field: "email", headerName: "Email", flex: 1.5 },
		{ field: "phone_number", headerName: "Phone", flex: 1 },
		{
			field: "role",
			headerName: "Role",
			flex: 1,
			renderCell: (params) => <RoleBadge role={params.value} />,
		},
		{ field: "region_name", headerName: "Region", flex: 1 },
		{ field: "manager_name", headerName: "Manager", flex: 1 },
		{ field: "city", headerName: "City", flex: 1 },
		{ field: "area", headerName: "Area", flex: 1 },
		{
			field: "actions",
			headerName: "Actions",
			// width: 120,
			sortable: false,
			renderCell: (params) => (
				<IconButton
					size="small"
					color="primary"
					onClick={() => handleView(params.row)}
				>
					< VisibilityIcon />
				</IconButton>
			),
		},
	];

	return (
		<Box>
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
					<Typography variant="h5" fontWeight="bold">
						Users List
					</Typography>
				</Box>

				<Box>
					<Button
						variant="contained"
						component={RouterLink}
  						to="/users/new"
						sx={{
							backgroundColor: "#003f8a",
							fontWeight: 600,
							py: 1,
							px: 3,
							textTransform: "none",
							borderRadius: 5,
							color: "#fff",
							"&:hover": { backgroundColor: "#002e6b",
      						color: "#fff", },
						}}
					>
						<Box className="inline-flex items-center gap-2">
							<AddIcon />
							New User
						</Box>
					</Button>
				</Box>
			</Box>

			<Grid container spacing={2} mb={4}>
				<Grid size={8}>
					<TextField
						placeholder="Search ..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						fullWidth
						size="small"
						variant="outlined"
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
						id="filter"
						label="Filter by Role"
						placeholder="Select Role"
						value={roleFilter}
						onChange={(e) => setRoleFilter(e.target.value)}
						fullWidth
						size="small"
					>
						<MenuItem value="">All</MenuItem>
						<MenuItem value="admin">Admin</MenuItem>
						<MenuItem value="manager">Manager</MenuItem>
						<MenuItem value="employee">Employee</MenuItem>
						<MenuItem value="volunteer">Volunteer</MenuItem>
					</TextField>
				</Grid>
				<Grid size={2}>
					<TextField
						select
						id="region"
						label="Filter by Region"
						placeholder="Select Region"
						value={regionFilter}
						onChange={(e) => setRegionFilter(e.target.value)}
						fullWidth
						size="small"
					>
						<MenuItem value="">All</MenuItem>
						<MenuItem value="Northeast">Northeast</MenuItem>
						<MenuItem value="Midwest">Midwest</MenuItem>
						<MenuItem value="South">South</MenuItem>
						<MenuItem value="West">West</MenuItem>
					</TextField>
				</Grid>
			</Grid>

			<Paper elevation={1} sx={{ height: 530, borderRadius: 2, overflowX: "hidden"  }}>
				<DataGrid
					rows={filteredRows}
					columns={columns}
					paginationModel={{ pageSize: 10, page: 0 }}
					pageSizeOptions={[10]}
					getRowId={(row) => row.id}
					disableRowSelectionOnClick
					sx={{
						width: "100%",
						border: "none",
						fontSize: "0.9rem",
						overflowX: "hidden !important",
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
			<Dialog
				open={open}
				onClose={() => setOpen(false)}
				maxWidth="sm"
				fullWidth
				PaperProps={{
					sx: { borderRadius: 3, overflow: "hidden" },
				}}
			>
				{selectedUser && (
					<>
						<DialogTitle sx={{ p: 3, bgcolor: "#f9fafc" }}>
							<Box display="flex" alignItems="center" gap={2}>
								{selectedUser.avatar_url ? (
									<Box
										component="img"
										src={selectedUser.avatar_url}
										alt={selectedUser.name}
										sx={{
											width: 56,
											height: 56,
											borderRadius: "50%",
											objectFit: "cover",
											boxShadow: 1,
										}}
									/>
								) : (
									<Box
										sx={{
											width: 56,
											height: 56,
											borderRadius: "50%",
											bgcolor: "#e3f2fd",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											fontSize: "1.5rem",
											fontWeight: "bold",
											color: "#1976d2",
											boxShadow: 1,
										}}
									>
										{selectedUser.name.charAt(0).toUpperCase()}
									</Box>
								)}

								<Box>
									<Typography variant="h6" fontWeight="bold">
										{selectedUser.name}
									</Typography>
									<Typography variant="body2" color="text.secondary">
										{selectedUser.email}
									</Typography>
								</Box>
							</Box>
						</DialogTitle>

						<Divider />

						<DialogContent sx={{ p: 3 }}>
							<Grid container spacing={2}>
								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										Role
									</Typography>
									<RoleBadge role={selectedUser.role} />
								</Grid>
								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										Phone
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.phone_number || "-"}
									</Typography>
								</Grid>

								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										Region
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.region_name || "-"}
									</Typography>
								</Grid>
								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										Manager
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.manager_name || "-"}
									</Typography>
								</Grid>

								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										City
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.city || "-"}
									</Typography>
								</Grid>
								<Grid size={6}>
									<Typography variant="subtitle2" color="text.secondary">
										Area
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.area || "-"}
									</Typography>
								</Grid>

								<Grid size={12}>
									<Typography variant="subtitle2" color="text.secondary">
										Created At
									</Typography>
									<Typography fontWeight={500}>
										{selectedUser.created_at
											? format(new Date(selectedUser.created_at), "dd-MMM-yyyy")
											: "-"}
									</Typography>
								</Grid>
							</Grid>
						</DialogContent>

						<Divider />

						<DialogActions sx={{ p: 2 }}>
							<Button
								onClick={() => setOpen(false)}
								variant="contained"
								sx={{
									backgroundColor: "#003f8a",
									"&:hover": { backgroundColor: "#002e6b" },
									borderRadius: 3,
									px: 3,
									textTransform: "none",
									fontWeight: 600,
								}}
							>
								Close
							</Button>
						</DialogActions>
					</>
				)}
			</Dialog>
		</Box>
	);
};

export default Users;
