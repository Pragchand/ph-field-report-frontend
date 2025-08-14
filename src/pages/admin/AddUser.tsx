import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    TextField,
    Grid,
    Paper,
    MenuItem,
    Button,
    styled,
    Typography
} from '@mui/material';
import Sidebar from "../../layout/Sidebar";
import toast from 'react-hot-toast';
import axios from 'axios';
import { ADMIN_TOKEN_KEY } from '../../constants/storageKeys';

interface UserFormData {
    name: string;
    email: string;
    role: string;
    phone?: string;
    password: string;
    description: string;
    address: string;
    region: string;
    state: string;
    city: string;
    area: string;
    avatar_url: string;
}

const CustomButton = styled(Button)(({ theme }) => ({
    fontWeight: 600,
    width: '100%',
    color: '#fff',
    backgroundColor: '#007bff',
    '&:hover': {
        backgroundColor: '#0056b3',
    },
    '&.Mui-disabled': {
        backgroundColor: '#adb5bd',
        color: '#6c757d',
    },
}));

const Dashboard = () => {

    const navigate = useNavigate();
    const [formData, setFormData] = useState<UserFormData>({
        name: '',
        email: '',
        role: '',
        phone: '',
        password: '',
        description: '',
        address: '',
        region: '',
        state: '',
        city: '',
        area: '',
        avatar_url: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFormData((prev) => ({ ...prev, avatar_url: e.target.files![0].name }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      toast.error('Admin token not found.');
      return;
    }

    const form = new FormData();
    form.append('name', formData.name);
    form.append('email', formData.email);
    form.append('role', formData.role);
    form.append('password', formData.password);
    form.append('description', formData.description);
    form.append('phone', formData.phone || '');
    form.append('address', formData.address);
    form.append('region', formData.region);
    form.append('state', formData.state);
    form.append('city', formData.city);
    form.append('area', formData.area);

    // File append
    const fileInput = document.querySelector<HTMLInputElement>('input[name="profile"]');
    if (fileInput?.files?.[0]) {
      form.append('avatar_url', fileInput.files[0]);
    }

    await axios.post(`${import.meta.env.VITE_API_URL}/api/users`, form, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    toast.success('User added successfully!');
    navigate('/admin/users');
  } catch (error: any) {
    console.error(error);
    if (error.response?.data) {
      toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
    } else {
      toast.error('Failed to add user.');
    }
  }
};

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
            <Sidebar />

            <Box
                sx={{
                    position: "fixed",
                    top: "50%",
                    left: "57%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "#f5f5f5",
                    width: "83%",
                    minHeight: "100vh",
                    px: 2,
                }}
            >
                <Typography variant="h4" gutterBottom sx={{ mb: 1, mt: 4, ml: 22, color: 'black', }}>
                    Add New User
                </Typography>
                <Paper elevation={4} sx={{ p: 4, borderRadius: 4, width: 800, margin: 'auto' }}>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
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
                                    <MenuItem value="employee">Employee</MenuItem>
                                    <MenuItem value="volunteer">Volunteer</MenuItem>
                                </TextField>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6 }}>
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
                            <Grid size={{ xs: 12, sm: 6 }}>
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
                                    select
                                    fullWidth
                                    label="Region"
                                    name="region"
                                    value={formData.region}
                                    onChange={handleChange}
                                    required
                                >
                                    <MenuItem value="northeast">Northeast</MenuItem>
                                    <MenuItem value="midwest">Midwest</MenuItem>
                                    <MenuItem value="south">South</MenuItem>
                                    <MenuItem value="west">West</MenuItem>
                                </TextField>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="State"
                                    name="state"
                                    value={formData.state}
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
                            <Grid size={{ xs: 12, sm: 12 }} sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 2 }}>
                                <Button
                                    variant="contained"
                                    color="grey"
                                    onClick={() => navigate(-1)}
                                >
                                    Cancel
                                </Button>
                                <CustomButton type="submit" sx={{ width: "auto" }}>
                                    Add User
                                </CustomButton>
                            </Grid>
                    </form>
                </Paper>
            </Box>
        </Box>
    );
};

export default Dashboard;
