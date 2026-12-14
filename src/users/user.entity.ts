import { Exclude } from "class-transformer";
import { AfterInsert, AfterRemove, AfterUpdate, Column, Entity,  OneToMany,  PrimaryGeneratedColumn } from "typeorm";
import { Report } from "../reports/report.entity.js";
import type { Relation } from "typeorm";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;
    // @Exclude()
    @Column()
    password: string;
    @Column()
    email: string;

    @AfterInsert()
    logInsert() {
        console.log('Inserted User with id:', this.id);
    }

    @AfterUpdate()
    logUpdate() {
        console.log('Updated User with id:', this.id);
    }

    @AfterRemove()
    logRemove() {
        console.log('Removed User with id:', this.id);
    }

    @OneToMany(()=>Report, (report)=> report.user)
    reports: Relation<Report[]>
}
