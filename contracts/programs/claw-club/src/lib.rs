use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, MintTo};
use anchor_spl::associated_token::AssociatedToken;
use mpl_token_metadata::instruction::{create_metadata_accounts_v3, create_master_edition_v3};

declare_id!("45v5W7U3RBDyE4CiHDd97p24iN7NeChegQ5UHwaeA3R5");

#[program]
pub mod claw_club {
    use super::*;

    /// Initialize the collection
    pub fn initialize_collection(
        ctx: Context<InitializeCollection>,
        max_supply: u64,
        mint_price: u64,
    ) -> Result<()> {
        let collection = &mut ctx.accounts.collection;
        collection.authority = ctx.accounts.authority.key();
        collection.max_supply = max_supply;
        collection.current_supply = 0;
        collection.mint_price = mint_price;
        collection.minting_enabled = false;
        collection.bump = *ctx.bumps.get("collection").unwrap();
        
        msg!("Collection initialized: {} max supply, {} SOL price", max_supply, mint_price);
        Ok(())
    }

    /// Toggle minting on/off
    pub fn toggle_minting(ctx: Context<ToggleMinting>) -> Result<()> {
        let collection = &mut ctx.accounts.collection;
        collection.minting_enabled = !collection.minting_enabled;
        
        msg!("Minting {}", if collection.minting_enabled { "ENABLED" } else { "DISABLED" });
        Ok(())
    }

    /// Update mint price
    pub fn update_mint_price(ctx: Context<UpdateMintPrice>, new_price: u64) -> Result<()> {
        let collection = &mut ctx.accounts.collection;
        let old_price = collection.mint_price;
        collection.mint_price = new_price;
        
        msg!("Mint price updated: {} SOL -> {} SOL", old_price, new_price);
        Ok(())
    }

    /// Mint a new NFT
    pub fn mint_nft(
        ctx: Context<MintNFT>,
        name: String,
        symbol: String,
        uri: String,
    ) -> Result<()> {
        let collection = &mut ctx.accounts.collection;
        
        // Check minting enabled
        require!(collection.minting_enabled, ErrorCode::MintingDisabled);
        
        // Check supply
        require!(
            collection.current_supply < collection.max_supply,
            ErrorCode::MaxSupplyReached
        );
        
        // Check payment (simplified - in production use proper SOL transfer)
        require!(
            ctx.accounts.minter.lamports() >= collection.mint_price,
            ErrorCode::InsufficientFunds
        );
        
        // Mint NFT token
        let cpi_accounts = MintTo {
            mint: ctx.accounts.mint.to_account_info(),
            to: ctx.accounts.token_account.to_account_info(),
            authority: ctx.accounts.collection.to_account_info(),
        };
        
        let seeds = &[
            b"collection",
            collection.authority.as_ref(),
            &[collection.bump],
        ];
        let signer = &[&seeds[..]];
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        
        token::mint_to(cpi_ctx, 1)?;
        
        // Update supply
        collection.current_supply += 1;
        
        msg!("NFT minted: {} ({}/{})", name, collection.current_supply, collection.max_supply);
        Ok(())
    }

    /// Withdraw funds (authority only)
    pub fn withdraw(ctx: Context<Withdraw>, amount: u64) -> Result<()> {
        let collection = &ctx.accounts.collection;
        
        **ctx.accounts.collection.to_account_info().try_borrow_mut_lamports()? -= amount;
        **ctx.accounts.authority.to_account_info().try_borrow_mut_lamports()? += amount;
        
        msg!("Withdrawn {} lamports to authority", amount);
        Ok(())
    }
}

// ========== CONTEXTS ==========

#[derive(Accounts)]
pub struct InitializeCollection<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Collection::LEN,
        seeds = [b"collection", authority.key().as_ref()],
        bump
    )]
    pub collection: Account<'info, Collection>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ToggleMinting<'info> {
    #[account(
        mut,
        seeds = [b"collection", authority.key().as_ref()],
        bump = collection.bump,
        has_one = authority
    )]
    pub collection: Account<'info, Collection>,
    
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct UpdateMintPrice<'info> {
    #[account(
        mut,
        seeds = [b"collection", authority.key().as_ref()],
        bump = collection.bump,
        has_one = authority
    )]
    pub collection: Account<'info, Collection>,
    
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct MintNFT<'info> {
    #[account(
        mut,
        seeds = [b"collection", collection.authority.as_ref()],
        bump = collection.bump
    )]
    pub collection: Account<'info, Collection>,
    
    #[account(
        init,
        payer = minter,
        mint::decimals = 0,
        mint::authority = collection,
        mint::freeze_authority = collection
    )]
    pub mint: Account<'info, Mint>,
    
    #[account(
        init,
        payer = minter,
        associated_token::mint = mint,
        associated_token::authority = minter
    )]
    pub token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub minter: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Withdraw<'info> {
    #[account(
        mut,
        seeds = [b"collection", authority.key().as_ref()],
        bump = collection.bump,
        has_one = authority
    )]
    pub collection: Account<'info, Collection>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
}

// ========== STATE ==========

#[account]
pub struct Collection {
    pub authority: Pubkey,        // 32
    pub max_supply: u64,           // 8
    pub current_supply: u64,       // 8
    pub mint_price: u64,           // 8 (in lamports)
    pub minting_enabled: bool,     // 1
    pub bump: u8,                  // 1
}

impl Collection {
    pub const LEN: usize = 32 + 8 + 8 + 8 + 1 + 1;
}

// ========== ERRORS ==========

#[error_code]
pub enum ErrorCode {
    #[msg("Minting is currently disabled")]
    MintingDisabled,
    
    #[msg("Max supply reached")]
    MaxSupplyReached,
    
    #[msg("Insufficient funds for minting")]
    InsufficientFunds,
}
