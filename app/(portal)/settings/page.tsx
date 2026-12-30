"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { PageHead } from "@/components/chrome";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export default function Settings() {
  const [me, setMe] = useState<any>(null);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    fetch("/api/auth/me").then(r => (r.ok ? r.json() : null)).then(setMe).catch(() => {});
  }, []);
  function theme(next: boolean) {
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("cu-theme", next ? "dark" : "light"); } catch {}
    setDark(next);
  }
  return (
    <div className="animate-fade-up">
      <PageHead title="Settings" sub="Appearance and session" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Choose how the portal looks on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="flex items-center gap-3">
                {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                <div>
                  <Label htmlFor="theme">Dark mode</Label>
                  <p className="text-sm text-muted-foreground">{dark ? "Dark theme is on." : "Light theme is on."}</p>
                </div>
              </div>
              <Switch id="theme" checked={dark} onCheckedChange={theme} aria-label="Toggle dark mode" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
            <CardDescription>Your CUIMS session on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            {me ? (
              <Table><TableBody>
                <TableRow><TableCell className="text-muted-foreground">Signed in as</TableCell>
                  <TableCell><strong>{me.name || "Student"}</strong> ({me.uid})</TableCell></TableRow>
                <TableRow><TableCell className="text-muted-foreground">Session expires</TableCell>
                  <TableCell>{me.exp ? new Date(me.exp * 1000).toLocaleString() : "—"}</TableCell></TableRow>
                <TableRow><TableCell className="text-muted-foreground">Persistence</TableCell>
                  <TableCell>30 days, auto-refreshed on use.</TableCell></TableRow>
              </TableBody></Table>
            ) : <p className="text-sm text-muted-foreground">Loading session…</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
