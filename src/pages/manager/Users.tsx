import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import VisibilityIcon from '@mui/icons-material/Visibility';
import toast from "react-hot-toast";
import AddIcon from '@mui/icons-material/Add';
import { Link as RouterLink } from "react-router-dom";
import SearchIcon from '@mui/icons-material/Search';
interface User {
	id: number;
	name: string;
	email: string;
	role: string;
	phone_number: string;
	city: string;
	created_at: string;
	description: string;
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
	const [rows, setRows] = useState<User[]>([]);
	const [filteredRows, setFilteredRows] = useState<User[]>([]);
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(10);
	const [open, setOpen] = useState(false);
	const [editOpen, setEditOpen] = useState(false);
	const [selectedUser, setSelectedUser] = useState<User | null>(null);
	const [formData, setFormData] = useState<Partial<User>>({});

	useEffect(() => {
		const fetchUsers = async () => {
			try {
				const token = localStorage.getItem("AUTH_TOKEN");
				const response = await fetch(
					`${import.meta.env.VITE_API_URL}/api/users/`,
					{
						headers: {
							Authorization: `Bearer ${token}`,
							"Content-Type": "application/json",
						},
					}
				);
				const data: User[] = await response.json();
				const filteredData = data.filter(
					(user) =>
						user.role === "employee" || user.role === "volunteer"
				);
				setRows(filteredData);
				setFilteredRows(filteredData);
			} catch (error) {
				console.error("Failed to fetch users:", error);
			}
		};

		fetchUsers();
	}, []);

	const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
		const value = e.target.value.toLowerCase();
		setSearch(value);
		const filtered = rows.filter(
			(row) =>
				(row.role === "employee" || row.role === "volunteer") &&
				(row.name.toLowerCase().includes(value) ||
					row.email.toLowerCase().includes(value) ||
					row.role.toLowerCase().includes(value) ||
					row.city?.toLowerCase().includes(value))
		);
		setFilteredRows(filtered);
		setPage(0);
	};
	const handleChangePage = (
		_event: React.MouseEvent<HTMLButtonElement> | null,
		newPage: number
	) => {
		setPage(newPage);
	};

	const handleChangeRowsPerPage = (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		setRowsPerPage(parseInt(event.target.value, 10));
		setPage(0);
	};

	const handleViewUser = (user: User) => {
		setSelectedUser(user);
		setOpen(true);
	};

	const handleEditUser = (user: User) => {
		setSelectedUser(user);
		setFormData(user);
		setEditOpen(true);
	};

	const handleSave = async () => {
		try {
			const token = localStorage.getItem("AUTH_TOKEN");
			const formDataToSend = new FormData();

			Object.entries(formData).forEach(([key, value]) => {
				if (value !== null && value !== undefined) {
					formDataToSend.append(key, value as any);
				}
			});

			await fetch(`${import.meta.env.VITE_API_URL}/api/users/by-id/${selectedUser?.id}`, {
				method: "PUT",
				headers: {
					Authorization: `Bearer ${token}`,
				},
				body: formDataToSend,
			});

			setRows((prev) =>
				prev.map((u) => (u.id === selectedUser?.id ? { ...u, ...formData } as User : u))
			);
			setFilteredRows((prev) =>
				prev.map((u) => (u.id === selectedUser?.id ? { ...u, ...formData } as User : u))
			);

			setEditOpen(false);
			toast.success("User record updated");
		} catch (error) {
			console.error("Failed to update user:", error);
			toast.error("Failed to load form data.");
		}
	};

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
						<Typography
							variant="h5"
							fontWeight="bold"
							color="black"
						>
							Users List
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
								placeholder="Search by name, email, role, city"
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
						<Box>
							<Button
								component={RouterLink}
								to="/users/new"
								variant="contained"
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
								<Box className="inline-flex items-center gap-2">
									<AddIcon/>
									New User
								</Box>
							</Button>
						</Box>
					</Box>
				</Box>
				<Paper elevation={1} sx={{ borderRadius: 2 }}>
					<TableContainer>
						<Table size="small">
							<TableHead sx={{ backgroundColor: "#eef2fb" }}>
								<TableRow>
									<TableCell>#</TableCell>
									<TableCell>Name</TableCell>
									<TableCell>Email</TableCell>
									<TableCell>Role</TableCell>
									<TableCell>Phone</TableCell>
									<TableCell>City</TableCell>
									<TableCell>Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{filteredRows
									.slice(
										page * rowsPerPage,
										page * rowsPerPage + rowsPerPage
									)
									.map((row, index) => (
										<TableRow
											key={row.id}
											hover
											sx={{
												"&:hover": {
													backgroundColor: "#f9f9f9",
												},
											}}
										>
											<TableCell>
												{page * rowsPerPage + index + 1}
											</TableCell>
											<TableCell>{row.name}</TableCell>
											<TableCell>{row.email}</TableCell>
											<TableCell>
												<RoleBadge role={row.role} />
											</TableCell>
											<TableCell>
												{row.phone_number}
											</TableCell>
											<TableCell>{row.city}</TableCell>
											<TableCell>
												<IconButton
													size="small"
													color="primary"
													onClick={() => handleEditUser(row)}
												>
													<span className="material-symbols-outlined">
														edit
													</span>
												</IconButton>
												<IconButton
													size="small"
													color="primary"
													onClick={() =>
														handleViewUser(row)
													}
													sx={{ ml: 2 }}
												>
													<VisibilityIcon />
												</IconButton>
											</TableCell>
										</TableRow>
									))}
							</TableBody>
						</Table>
					</TableContainer>

					<TablePagination
						component="div"
						count={rows.length}
						page={page}
						onPageChange={handleChangePage}
						rowsPerPage={rowsPerPage}
						onRowsPerPageChange={handleChangeRowsPerPage}
					/>
				</Paper>
			</Box>
			<Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
				{selectedUser && (
					<>
						<DialogTitle>
							<Box display="flex" alignItems="center" gap={2}>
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
									}}
								>
									{selectedUser.name.charAt(0).toUpperCase()}
								</Box>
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

						<DialogContent dividers>
							<Grid container spacing={2}>
								<Grid size={{ xs: 6 }}>
									<Typography variant="subtitle2" color="text.secondary">
										Description
									</Typography>
									<Typography>{selectedUser.description}</Typography>
								</Grid>
								<Grid size={{ xs: 6 }}>
									<Typography variant="subtitle2" color="text.secondary">
										Role
									</Typography>
									<RoleBadge role={selectedUser.role} />
								</Grid>
								<Grid size={{ xs: 6 }}>
									<Typography variant="subtitle2" color="text.secondary">
										Phone
									</Typography>
									<Typography>{selectedUser.phone_number || "-"}</Typography>
								</Grid>
								<Grid size={{ xs: 6 }}>
									<Typography variant="subtitle2" color="text.secondary">
										City
									</Typography>
									<Typography>{selectedUser.city || "-"}</Typography>
								</Grid>
							</Grid>
						</DialogContent>

						<DialogActions>
							<Button
								onClick={() => setOpen(false)}
								variant="contained"
								sx={{
									backgroundColor: "#003f8a",
									"&:hover": { backgroundColor: "#002e6b" },
									borderRadius: 2,
									px: 3,
								}}
							>
								Close
							</Button>
						</DialogActions>
					</>
				)}
			</Dialog>

			<Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
				<DialogTitle>Edit User</DialogTitle>
				<Divider />
				<DialogContent dividers>
					<Grid container spacing={2}>
						<Grid size={{ xs: 12 }}>
							<TextField
								fullWidth
								label="Name"
								value={formData.name || ""}
								onChange={(e) => setFormData({ ...formData, name: e.target.value })}
							/>
						</Grid>
						<Grid size={{ xs: 12 }}>
							<TextField
								fullWidth
								label="Email"
								value={formData.email || ""}
								onChange={(e) => setFormData({ ...formData, email: e.target.value })}
							/>
						</Grid>
						<Grid size={{ xs: 12 }}>
							<TextField
								fullWidth
								label="Phone"
								value={formData.phone_number || ""}
								onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
							/>
						</Grid>
						<Grid size={{ xs: 12 }}>
							<TextField
								fullWidth
								label="City"
								value={formData.city || ""}
								onChange={(e) => setFormData({ ...formData, city: e.target.value })}
							/>
						</Grid>
					</Grid>
				</DialogContent>
				<DialogActions>
					<Button onClick={() => setEditOpen(false)}>Cancel</Button>
					<Button variant="contained" onClick={handleSave}>
						Save
					</Button>
				</DialogActions>
			</Dialog>
		</Box>
	);
};

export default Users;
