import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, List, ListItemButton, ListItemText, Typography, Divider, Button } from "@mui/material";

const menuItemsByRole = {
  admin: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Schedules", path: "/schedules" },
    { label: "Fundraising Targets", path: "/fundraising-targets" },
    { label: "Events & Campaigns", path: "/events" },
    { label: "Work Assignments", path: "/work-assignments" },
    { label: "Users Management", path: "/admin/users" },
    { label: "Leave Management", path: "/leave-management" },
    { label: "Mosque Sermons", path: "/mosque-sermons" },
    { label: "Donors & Sponsors", path: "/donors" },
    { label: "Donations", path: "/donations" },
    { label: "Reports", path: "/reports" },
  ],
  manager: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Users", path: "/manager/users" },
    { label: "Team Tasks", path: "/team-tasks" },
    { label: "Work Assignments", path: "/work-assignments" },
    { label: "Review Performance", path: "/review-performance" },
    { label: "Manage Donors", path: "/manage-donors" },
    { label: "Regional Reports", path: "/regional-reports" },
  ],
  employee: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Schedules", path: "/schedules" },
    { label: "Events & Campaigns", path: "/events" },
    { label: "Work Assignments", path: "/work-assignments" },
    { label: "Volunteers", path: "/employee/users" },
    { label: "Donations", path: "/donations" },
    { label: "Leave Management", path: "/leave-management" },
    { label: "Mosque Sermons", path: "/mosque-sermons" },
    { label: "Donors & Sponsors", path: "/donors" },
  ],
  volunteer: [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Schedules", path: "/schedules" },
    { label: "Leave Management", path: "/leave-management" },
    { label: "Profile", path: "/profile" },
  ],
  default: [
    { label: "Dashboard", path: "/dashboard" },
  ],
};

const Sidebar = () => {
  const [panelTitle, setPanelTitle] = useState("Dashboard");
  const [menuItems, setMenuItems] = useState(menuItemsByRole.default);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }

    const role = localStorage.getItem("role")?.toLowerCase();
    if (role) {
      setPanelTitle(role.charAt(0).toUpperCase() + role.slice(1) + " Panel");
      setMenuItems(menuItemsByRole[role] || menuItemsByRole.default);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <Box
      sx={{
        width: 240,
        bgcolor: "#ebeaeaff",
        color: "black",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
      }}
    >
      <Typography variant="h6" fontWeight="bold" mb={2} padding={2}>
        {panelTitle}
      </Typography>
      <Divider sx={{ bgcolor: "rgba(255,255,255,0.3)", mb: 2 }} />
      <List sx={{ flexGrow: 1 }}>
        {menuItems.map((item, index) => (
          <ListItemButton
            key={index}
            onClick={() => navigate(item.path)}
            sx={{
              borderRadius: 1,
              mb: 1,
              "&:hover": { bgcolor: "#dddbdbff" },
            }}
          >
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: 14 }}
            />
          </ListItemButton>
        ))}
      </List>
      <Box
        sx={{
          p: 2,
          borderTop: "1px solid #ccc",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Button
          variant="contained"
          sx={{
            bgcolor: "#ebeaeaff",
            color: "black",
            px: 6,
            mr: 6,
            "&:hover": { bgcolor: "#dcdcdc" },
          }}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default Sidebar;
