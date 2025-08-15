import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, List, ListItemButton, ListItemText, Typography, Divider, Button } from "@mui/material";

const menuItemsByRole = {
  admin: [
    {
      title: "Fundraising",
      items: [
        // { label: "Dashboard", path: "/dashboard" },
        { label: "Dinners", path: "/dinners" },
        { label: "Emergency", path: "/emergency" },
        { label: "Sisters", path: "/sisters" },
        { label: "Small Gatherings", path: "/small-gatherings" },
        { label: "Masjid Gatherings", path: "/masjid-gatherings" },
        { label: "Donation Boxes", path: "/donation-boxes" },
        { label: "Orphanage", path: "/orphanage" },
        { label: "Partners", path: "/partners" },
        { label: "Solicit", path: "/solicit" },
      ],
    },
    {
      title: "Reachouts",
      items: [
        { label: "Imams", path: "/imams" },
        { label: "Partners", path: "/partners" },
        { label: "Volunteers", path: "/volunteers" },
        { label: "Groups", path: "/groups" },
        { label: "Individual", path: "/individual" },
        { label: "Sisters", path: "/sisters" },
      ]
    },
    {
      title: "Meetings",
      items: [
        { label: "Imams", path: "/imams" },
        { label: "Partners", path: "/partners" },
        { label: "Volunteers", path: "/volunteers" },
        { label: "Groups", path: "/groups" },
        { label: "Individuals", path: "/individuals" },
        { label: "Workshops", path: "/workshops" },
      ]
    },
    {
      title: "Ramadan",
      items: [
        { label: "Ramadan Friday", path: "/ramadan-friday" },
        { label: "Iftar Fundraising", path: "/iftar-fundraising" },
        { label: "Taraweeh", path: "/taraweeh" },
        { label: "Quran Night", path: "/quran-night" },
        { label: "Others", path: "/Others" },
      ]
    },
    {
      title: "Sermons",
      items: [
        { label: "Sermons", path: "/sermons" },
      ]
    },
    {
      title: "Online Fundraising",
      items: [
        { label: "Donations", path: "/donations" },
        { label: "Influencers", path: "/influencers" },
      ]
    },
    {
      title: "Reports",
      items: [
        { label: "Reports", path: "/reports" },
      ]
    },
    {
      title: "Users",
      items: [
        { label: "Users", path: "/admin/users" },
      ]
    },
    {
      title: "Donors",
      items: [
        { label: "Donors", path: "/donors" },
      ]
    },
    {
      title: "Partners",
      items: [
        { label: "Partners", path: "/partners" },
      ]
    },
  ],

  manager: [
    {
      title: "A",
      items: [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Users", path: "/manager/users" },
        { label: "Team Tasks", path: "/team-tasks" },
        { label: "Work Assignments", path: "/work-assignments" },
        { label: "Review Performance", path: "/review-performance" },
        { label: "Manage Donors", path: "/manage-donors" },
        { label: "Regional Reports", path: "/regional-reports" },
    ],
    }
  ],
  employee: [
    {
      title: "A",
      items: [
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
    }
  ],
  volunteer: [
    {
      title: "A",
      items: [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Schedules", path: "/schedules" },
        { label: "Leave Management", path: "/leave-management" },
        { label: "Profile", path: "/profile" },
      ],
    }
  ],
  default: [
    {
      title: "Dashboard",
      items: [
        { label: "Dashboard", path: "/dashboard" },
      ],
    }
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
        overflow: "hidden",
      }}
    >
      <Typography variant="h6" fontWeight="bold" mb={2} padding={2}>
        {panelTitle}
      </Typography>
      <Divider sx={{ bgcolor: "rgba(255,255,255,0.3)", mb: 2 }} />
      <List sx={{ flexGrow: 1, overflowY: "auto", pr: 1, scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none",}, }}>
        {menuItems.map((section, sectionIndex) => (
          <Box key={sectionIndex}>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ px: 2, mt: 2 }}>
              {section.title}
            </Typography>
            {section.items.map((menuItem, menuIndex) => (
              <ListItemButton
                key={menuIndex}
                onClick={() => navigate(menuItem.path)}
                sx={{
                  borderRadius: 1,
                  ml: 2,
                  "&:hover": { bgcolor: "#dddbdbff" },
                }}
              >
                <ListItemText
                  primary={menuItem.label}
                  primaryTypographyProps={{ fontSize: 14 }}
                />
              </ListItemButton>
            ))}
          </Box>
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
