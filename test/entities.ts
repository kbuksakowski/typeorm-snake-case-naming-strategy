import {
  ChildEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  TableInheritance,
  Tree,
  TreeChildren,
  TreeParent,
  Unique,
} from "typeorm";

export class GeoPoint {
  @Column("real")
  latitude: number;

  @Column("real")
  longitude: number;
}

export class Address {
  @Column("text")
  streetLine1: string;

  @Column("text", { name: "zip" })
  postalCode: string;

  @Column(() => GeoPoint)
  geoPoint: GeoPoint;
}

@Entity()
export class Tag {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  displayName: string;
}

@Entity()
@Unique(["emailAddress"])
export class UserAccount {
  @PrimaryGeneratedColumn()
  userID: number;

  @Column("text")
  firstName: string;

  @Column("text", { name: "LegacyLastName" })
  lastName: string;

  @Index()
  @Column("text")
  emailAddress: string;

  @Column("boolean")
  isHTTPSEnabled: boolean;

  @Column("text", { nullable: true })
  oAuth2Token: string;

  @Column(() => Address)
  homeAddress: Address;

  @Column(() => Address, { prefix: "work" })
  officeAddress: Address;

  @Column(() => Address, { prefix: false })
  billingAddress: Address;

  @CreateDateColumn()
  createdAt: Date;

  @OneToOne(() => UserProfile, (profile) => profile.owner)
  @JoinColumn()
  profile: UserProfile;

  @OneToMany(() => BlogPost, (post) => post.author)
  blogPosts: BlogPost[];

  @ManyToMany(() => Tag)
  @JoinTable()
  favouriteTags: Tag[];

  @ManyToMany(() => UserAccount)
  @JoinTable({ name: "user_friend" })
  friends: UserAccount[];
}

@Entity()
export class UserProfile {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("text", { nullable: true })
  bioText: string;

  @OneToOne(() => UserAccount, (user) => user.profile)
  owner: UserAccount;
}

@Entity({ name: "posts" })
export class BlogPost {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  titleText: string;

  @ManyToOne(() => UserAccount, (user) => user.blogPosts)
  author: UserAccount;

  @ManyToOne(() => UserAccount)
  @JoinColumn({ name: "reviewer" })
  reviewedBy: UserAccount;

  @ManyToOne(() => UserAccount)
  @JoinColumn({ referencedColumnName: "emailAddress" })
  editor: UserAccount;

  @ManyToMany(() => Tag)
  @JoinTable({
    joinColumn: { name: "postRef", referencedColumnName: "id" },
    inverseJoinColumn: { name: "tagRef", referencedColumnName: "id" },
  })
  tags: Tag[];
}

@Entity()
export class OrderLine {
  @PrimaryColumn("integer")
  orderNumber: number;

  @PrimaryColumn("integer")
  lineNo: number;

  @Column("integer")
  quantityOrdered: number;
}

@Entity()
export class S3Bucket {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  region2Code: string;
}

@Entity()
export class Shipment {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => OrderLine)
  orderLine: OrderLine;

  @ManyToMany(() => OrderLine)
  @JoinTable()
  extraLines: OrderLine[];

  @ManyToOne(() => S3Bucket)
  label3Bucket: S3Bucket;
}

@Entity()
@TableInheritance({ column: { type: "varchar", name: "kindOfContent" } })
export class Content {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  headLine: string;
}

@ChildEntity()
export class VideoContent extends Content {
  @Column("integer")
  durationSeconds: number;
}

@Entity()
@Tree("closure-table")
export class CategoryNode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column("text")
  categoryName: string;

  @TreeChildren()
  childNodes: CategoryNode[];

  @TreeParent()
  parentNode: CategoryNode;
}

export const entities = [
  Tag,
  UserAccount,
  UserProfile,
  BlogPost,
  OrderLine,
  S3Bucket,
  Shipment,
  Content,
  VideoContent,
  CategoryNode,
];
