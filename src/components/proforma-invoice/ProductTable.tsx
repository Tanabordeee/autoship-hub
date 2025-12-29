
import { Fragment } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PiItemForm } from "@/types";

interface ProductTableProps {
    items: PiItemForm[];
    updatePiItem: <K extends keyof PiItemForm>(index: number, field: K, value: PiItemForm[K]) => void;
    calculateTotal: () => number;
}

export function ProductTable({ items, updatePiItem, calculateTotal }: ProductTableProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label>Products</Label>
            </div>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Amount (USD)</TableHead>
                        <TableHead className="w-10" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {items.map((item, index) => (
                        <Fragment key={index}>
                            {/* 🔹 MAIN PRODUCT ROW */}
                            <TableRow>
                                <TableCell>
                                    <Input
                                        placeholder="Product description"
                                        value={item.description}
                                        onChange={(e) =>
                                            updatePiItem(index, "description", e.target.value)
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        value={item.unit}
                                        onChange={(e) =>
                                            updatePiItem(index, "unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        value={item.unit_price}
                                        onChange={(e) =>
                                            updatePiItem(index, "unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <span className="font-medium">
                                        ${(item.amount_in_usd || 0).toLocaleString()}
                                    </span>
                                </TableCell>
                                <TableCell />
                            </TableRow>

                            {/* 🔸 Year of Manufacture */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Input
                                        placeholder="Year of Manufacture"
                                        value={item.year_of_manufacture}
                                        onChange={(e) =>
                                            updatePiItem(index, "year_of_manufacture", e.target.value)
                                        }
                                    />
                                </TableCell>
                            </TableRow>

                            {/* 🔸 Chassis */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Input
                                        placeholder="Chassis"
                                        value={item.chassis}
                                        onChange={(e) =>
                                            updatePiItem(index, "chassis", e.target.value)
                                        }
                                    />
                                </TableCell>
                            </TableRow>

                            {/* 🔹 FREIGHT ROW (6 columns) */}
                            <TableRow>
                                <TableCell>
                                    <Input
                                        placeholder="Freight"
                                        value={item.freight_desc}
                                        onChange={(e) =>
                                            updatePiItem(index, "freight_desc", e.target.value)
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit"
                                        value={item.freight_unit}
                                        onChange={(e) =>
                                            updatePiItem(index, "freight_unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>


                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit Price"
                                        value={item.freight_unit_price}
                                        onChange={(e) =>
                                            updatePiItem(index, "freight_unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell className="font-medium">
                                    ${(item.freight_amount || 0).toLocaleString()}
                                </TableCell>

                                <TableCell />
                            </TableRow>

                            {/* 🔹 INSURANCE ROW (6 columns) */}
                            <TableRow>
                                <TableCell>
                                    <Input
                                        placeholder="Insurance"
                                        value={item.insurance_desc}
                                        onChange={(e) =>
                                            updatePiItem(index, "insurance_desc", e.target.value)
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit"
                                        value={item.insurance_unit}
                                        onChange={(e) =>
                                            updatePiItem(index, "insurance_unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit Price"
                                        value={item.insurance_unit_price}
                                        onChange={(e) =>
                                            updatePiItem(index, "insurance_unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell className="font-medium">
                                    ${(item.insurance_amount || 0).toLocaleString()}
                                </TableCell>

                                <TableCell />
                            </TableRow>

                            {/* 🔸 HS CODE */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Input
                                        placeholder="HS CODE"
                                        value={item.hs_code}
                                        onChange={(e) =>
                                            updatePiItem(index, "hs_code", e.target.value)
                                        }
                                    />
                                </TableCell>
                            </TableRow>
                        </Fragment>
                    ))}
                </TableBody>
            </Table>

            <div className="flex justify-end">
                <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                        Total Amount
                    </p>
                    <p className="text-2xl font-bold">
                        ${calculateTotal().toLocaleString()}
                    </p>
                </div>
            </div>
        </div>
    )
}
