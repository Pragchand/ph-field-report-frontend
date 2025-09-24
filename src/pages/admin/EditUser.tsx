import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface UserFormData {
	name: string;
	email: string;
	role: string;
	phone_number: string;
	description: string;
	address: string;
	region_id?: number | string;
	state: string;
	city: string;
	area: string;
	manager_id?: number;
	avatar_file?: File;
}

const EditUser = () => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [managers, setManagers] = useState<any[]>([]);
	const [regions, setRegions] = useState<any[]>([]);
	const [states, setStates] = useState<any[]>([]);
	const [formData, setFormData] = useState<UserFormData>({
		name: "",
		email: "",
		role: "",
		phone_number: "",
		description: "",
		address: "",
		region_id: "",
		state: "",
		city: "",
		area: "",
	});

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				const [userRes, managersRes, regionsRes] = await Promise.all([
					axios.get(
						`${import.meta.env.VITE_API_URL}/api/users/by-id/${id}`,
						{
							headers: { Authorization: `Bearer ${token}` },
						}
					),
					axios.get(
						`${import.meta.env.VITE_API_URL}/api/users/managers`,
						{
							headers: { Authorization: `Bearer ${token}` },
						}
					),
					axios.get(`${import.meta.env.VITE_API_URL}/api/regions`, {
						headers: { Authorization: `Bearer ${token}` },
					}),
				]);

				const userData = userRes.data;
				setFormData({
					name: userData.name || "",
					email: userData.email || "",
					role: userData.role || "",
					phone_number: userData.phone_number || "",
					description: userData.description || "",
					address: userData.address || "",
					region_id: userData.region_id || "",
					state: userData.state || "",
					city: userData.city || "",
					area: userData.area || "",
					manager_id: userData.manager_id || undefined,
				});

				setManagers(managersRes.data);
				setRegions(regionsRes.data);
			} catch (error) {
				console.error("Failed to fetch data", error);
				toast.error("Failed to fetch user data.");
			}
		};
		if (id) {
			fetchData();
		}
	}, [id]);

	useEffect(() => {
		if (formData.region_id) {
			const selectedRegion = regions.find(
				(r) => r.region_id === Number(formData.region_id)
			);
			setStates(selectedRegion?.states || []);
		} else {
			setStates([]);
		}
	}, [formData.region_id, regions]);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleManagerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const manager_id = Number(e.target.value);
		const selectedManager = managers.find((m) => m.id === manager_id);
		setFormData((prev) => ({
			...prev,
			manager_id,
			region_id: selectedManager?.region_id || "",
			state: selectedManager?.state || "",
		}));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFormData((prev) => ({
				...prev,
				avatar_file: e.target.files![0],
			}));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				toast.error("Token not found.");
				return;
			}

			const form = new FormData();
			Object.entries(formData).forEach(([key, value]) => {
				if (key === "avatar_file" && value) {
					form.append("avatar_url", value);
				} else if (
					value !== null &&
					value !== "" &&
					value !== undefined
				) {
					form.append(key, String(value));
				}
			});

			if (formData.role === "admin" || formData.role === "manager") {
				form.delete("manager_id");
			}

			await axios.put(
				`${import.meta.env.VITE_API_URL}/api/users/by-id/${id}`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			toast.success("User updated successfully!");
			navigate("/admin/users");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to update user.");
			}
		}
	};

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
				<Typography variant="h4" gutterBottom sx={{ mb: 2, mt: 4 }}>
					Edit User
				</Typography>
				<Paper
					elevation={4}
					sx={{
						p: 4,
						borderRadius: 4,
						maxWidth: 800,
						m: 4,
					}}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							{/* Name */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Full Name"
									name="name"
									value={formData.name}
									onChange={handleChange}
									required
								/>
							</Grid>

							{/* Email */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email Address"
									name="email"
									value={formData.email}
									onChange={handleChange}
									required
									type="email"
									disabled
								/>
							</Grid>

							{/* Role */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									select
									fullWidth
									label="Role"
									name="role"
									value={formData.role}
									onChange={handleChange}
									required
								>
									<MenuItem value="admin">Admin</MenuItem>
									<MenuItem value="manager">Manager</MenuItem>
									<MenuItem value="employee">
										Employee
									</MenuItem>
									<MenuItem value="volunteer">
										Volunteer
									</MenuItem>
								</TextField>
							</Grid>

							{/* Manager */}
							{(formData.role === "employee" ||
								formData.role === "volunteer") && (
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Manager"
										name="manager_id"
										value={formData.manager_id || ""}
										onChange={handleManagerChange}
										required
									>
										{managers.map((m) => (
											<MenuItem key={m.id} value={m.id}>
												{m.name}
											</MenuItem>
										))}
									</TextField>
								</Grid>
							)}

							{/* Region */}
							{formData.role !== "admin" && (
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Region"
										name="region_id"
										value={formData.region_id}
										onChange={handleChange}
										required
										disabled={
											formData.role === "employee" ||
											formData.role === "volunteer"
										}
									>
										<MenuItem value="">
											Select Region
										</MenuItem>
										{regions.map((r) => (
											<MenuItem
												key={r.region_id}
												value={r.region_id}
											>
												{r.region_name}
											</MenuItem>
										))}
									</TextField>
								</Grid>
							)}

							{/* State */}
							{formData.role !== "admin" && (
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="State"
										name="state"
										value={formData.state}
										onChange={handleChange}
										required
										disabled={
											formData.role === "employee" ||
											formData.role === "volunteer"
										}
									>
										<MenuItem value="">
											Select State
										</MenuItem>
										{states.map((s) => (
											<MenuItem
												key={s.state_id}
												value={s.state_id}
											>
												{s.state_name}
											</MenuItem>
										))}
									</TextField>
								</Grid>
							)}

							{/* Phone */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
									onChange={handleChange}
								/>
							</Grid>

							{/* Description */}
							<Grid size={12}>
								<TextField
									fullWidth
									label="Description"
									name="description"
									multiline
									rows={4}
									value={formData.description}
									onChange={handleChange}
									required
								/>
							</Grid>

							{/* Address */}
							<Grid size={12}>
								<TextField
									fullWidth
									label="Address"
									name="address"
									multiline
									rows={4}
									value={formData.address}
									onChange={handleChange}
									required
								/>
							</Grid>

							{/* City */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="City"
									name="city"
									value={formData.city}
									onChange={handleChange}
									required
								/>
							</Grid>

							{/* Area */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Area"
									name="area"
									value={formData.area}
									onChange={handleChange}
								/>
							</Grid>

							{/* Avatar */}
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									name="profile"
									type="file"
									onChange={handleFileChange}
								/>
							</Grid>
						</Grid>

						{/* Buttons */}
						<Grid
							size={12}
							sx={{
								display: "flex",
								justifyContent: "flex-end",
								gap: 2,
								mt: 2,
							}}
						>
							<Button
								variant="contained"
								onClick={() => navigate(-1)}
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
								variant="contained"
								type="submit"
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
								Update User
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default EditUser;
