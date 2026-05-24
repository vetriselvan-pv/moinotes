
CREATING A USERS TABLE IN THE POSTGRES SQL 

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);


Create index idx_users_username on users(username);


// an index is a data structure designed to speed up the retrieval of data from a table by providing a direct pointer to the physical location of rows.


CREATE TABLE moinote (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL ,
    amount NUMERIC(15, 2) NOT NULL,
    description VARCHAR(255) ,
    gold VARCHAR(25) NOT NULL ,
    created_on TIMESTAMP NOT NULL ,
    created_by VARCHAR(200) NOT NULL ,
    updated_on TIMESTAMP NOT NULL ,
    updated_by VARCHAR(200) NOT NULL ,

)