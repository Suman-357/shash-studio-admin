import React from "react";
import { useOutletContext } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { MessageCircle } from "lucide-react";

export const InquiriesPage = () => {
  const { inquiries = [] } = useOutletContext();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-primary">
          Inbound Inquiries &amp; Student Queries
        </h2>
        <p className="text-[13px] text-muted-foreground">
          Direct inquiries from the sanctuary contact form with 1-click WhatsApp messaging.
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Student Name</TableHead>
            <TableHead>WhatsApp Phone</TableHead>
            <TableHead>Program of Interest</TableHead>
            <TableHead>Message / Query</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Direct Contact</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inquiries.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                No inbound inquiries yet.
              </TableCell>
            </TableRow>
          ) : (
            inquiries.map((inq) => (
              <TableRow key={inq._id}>
                <TableCell className="text-[12px] text-muted-foreground">
                  {new Date(inq.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="font-bold text-primary">{inq.name}</TableCell>
                <TableCell className="font-semibold">{inq.whatsapp}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{inq.program}</Badge>
                </TableCell>
                <TableCell className="max-w-[320px]">
                  <p className="text-[13px] leading-relaxed">{inq.message}</p>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      inq.status === "contacted"
                        ? "info"
                        : inq.status === "resolved"
                          ? "success"
                          : "warning"
                    }
                  >
                    {(inq.status || "new").toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button asChild variant="accent" size="sm" className="rounded-full">
                    <a
                      href={`https://wa.me/91${String(inq.whatsapp || "").replace(/\D/g, "").slice(-10)}?text=Namaskara%20${encodeURIComponent(inq.name)}%2C%20thank%20you%20for%20contacting%20Shash%20Studios%20Mysuru.`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};
