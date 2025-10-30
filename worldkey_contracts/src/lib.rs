#![no_std]

use soroban_sdk::contracterror;

pub mod identity;
pub mod document;
pub mod permissions;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum ContractError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    Overflow = 3,
    IdentityExists = 4,
    IdentityNotFound = 5,
    DocumentExists = 6,
    DocumentNotFound = 7,
    NotAuthorized = 8,
    PermissionNotFound = 9,
}
