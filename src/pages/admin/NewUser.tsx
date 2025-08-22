import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	TextField,
	Grid,
	Paper,
	MenuItem,
	Button,
	Typography,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface UserFormData {
	name: string;
	email: string;
	role: string;
	phone_number: string;
	password: string;
	description: string;
	address: string;
	region: string | number;
	state: string | number;
	city: string;
	area: string;
	avatar_url: string;
	managerId?: number;
}

const NewUser = () => {
	const navigate = useNavigate();
	const [managers, setManagers] = useState<any[]>([]);
	const [regions, setRegions] = useState<any[]>([]);
	const [states, setStates] = useState<any[]>([]);

	const [formData, setFormData] = useState<UserFormData>({
		name: "",
		email: "",
		role: "",
		phone_number: "",
		password: "123456",
		description: "",
		address: "",
		region: "",
		state: "",
		city: "",
		area: "",
		avatar_url: "",
	});

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);

				const response = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/users`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setManagers(
					response.data.filter((u: any) => u.role === "manager")
				);

				const regionsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/regions`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setRegions(regionsResponse.data);
			} catch (error) {
				console.error("Failed to fetch managers/regions", error);
			}
		};

		fetchData();
	}, []);

	useEffect(() => {
		if (formData.region) {
			const selectedRegion = regions.find(
				(r) => r.region_id === Number(formData.region)
			);
			if (selectedRegion) {
				setStates(selectedRegion.states || []);
			}
		} else {
			setStates([]);
		}
	}, [formData.region, regions]);

	const handleManagerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const managerId = Number(e.target.value);
		const selectedManager = managers.find((m) => m.id === managerId);

		setFormData((prev) => ({
			...prev,
			managerId,
			region: selectedManager?.region || "",
			state: selectedManager?.state || "",
		}));
	};

	const handleChange = (
		e: React.ChangeEvent<
			| HTMLInputElement
			| HTMLTextAreaElement
			| { name?: string; value: unknown }
		>
	) => {
		const { name, value } = e.target;
		if (!name) return;

		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFormData((prev) => ({
				...prev,
				avatar_url: e.target.files![0].name,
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

			if (
				["manager", "employee", "volunteer"].includes(formData.role) &&
				!formData.region
			) {
				toast.error("Region is required for this role.");
				return;
			}

			const form = new FormData();
			Object.entries(formData).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== "") {
				if (key === "managerId") {
					if (
						formData.role === "employee" ||
						formData.role === "volunteer"
					) {
						form.append("manager_id", String(value));
					} else {
						form.append("manager_id", "");
					}
				} else {
					form.append(key, String(value));
				}
			}
		});

			const fileInput = document.querySelector<HTMLInputElement>(
				'input[name="profile"]'
			);
			if (fileInput?.files?.[0]) {
				form.append("avatar_url", fileInput.files[0]);
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/users`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			toast.success("User added successfully!");
			navigate("/admin/users");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to add user.");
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
					New User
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

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email Address"
									name="email"
									value={formData.email}
									onChange={handleChange}
									required
									type="email"
								/>
							</Grid>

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
							{(formData.role === "employee" ||
								formData.role === "volunteer") && (
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Manager"
										name="managerId"
										value={formData.managerId || ""}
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

							{formData.role !== "admin" && (
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Region"
										name="region"
										value={formData.region}
										onChange={handleChange}
										required
										disabled={formData.role === "employee" || formData.role === "volunteer"}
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
										disabled={formData.role === "employee" || formData.role === "volunteer"}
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

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
									onChange={handleChange}
								/>
							</Grid>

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
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Area"
									name="area"
									value={formData.area}
									onChange={handleChange}
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Password"
									name="password"
									type="password"
									value={formData.password}
									onChange={handleChange}
									required
									helperText="For now, default password is: 123456"
								/>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									name="profile"
									type="file"
									onChange={handleFileChange}
								/>
							</Grid>
						</Grid>
						<Grid
							size={{ xs: 12, sm: 12 }}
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
								Add User
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewUser;