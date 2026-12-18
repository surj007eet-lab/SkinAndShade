import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DealsCarousel } from "@/components/DealsBanner";
import { AMAZON_BEAUTY_DEALS_URL, AMAZON_DEALS_URL, AMAZON_FASHION_DEALS_URL, type SeasonalCampaign } from "@/data/deals";

const active = () => document.querySelector('[data-carousel-slide][aria-hidden="false"]');

describe("homepage deals carousel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it("rotates the three evergreen offers and wraps back to the start", () => {
    render(<DealsCarousel />);
    expect(active()).toHaveAttribute("data-carousel-slide", "fashion");
    act(() => vi.advanceTimersByTime(5500));
    expect(active()).toHaveAttribute("data-carousel-slide", "beauty");
    act(() => vi.advanceTimersByTime(5500));
    expect(active()).toHaveAttribute("data-carousel-slide", "today");
    act(() => vi.advanceTimersByTime(5500));
    expect(active()).toHaveAttribute("data-carousel-slide", "fashion");
  });

  it("offers direct sponsored links, previous/next, dot navigation and pause", () => {
    render(<DealsCarousel />);
    expect(screen.getByRole("link", {name:"Explore fashion deals"})).toHaveAttribute("href", AMAZON_FASHION_DEALS_URL);
    fireEvent.click(screen.getByRole("button", {name:"Next offer"}));
    expect(screen.getByRole("link", {name:"Explore beauty deals"})).toHaveAttribute("href", AMAZON_BEAUTY_DEALS_URL);
    expect(screen.getByRole("link", {name:"Explore beauty deals"})).toHaveAttribute("rel", "sponsored noopener noreferrer");
    fireEvent.click(screen.getByRole("button", {name:"Show Today's Deals on Amazon"}));
    expect(screen.getByRole("link", {name:"Explore today's deals"})).toHaveAttribute("href", AMAZON_DEALS_URL);
    fireEvent.click(screen.getByRole("button", {name:"Pause carousel"}));
    act(() => vi.advanceTimersByTime(11000));
    expect(active()).toHaveAttribute("data-carousel-slide","today");
    fireEvent.click(screen.getByRole("button", {name:"Previous offer"}));
    expect(active()).toHaveAttribute("data-carousel-slide","beauty");
    fireEvent.click(screen.getByRole("button", {name:"Play carousel"}));
    act(() => vi.advanceTimersByTime(5500));
    expect(active()).toHaveAttribute("data-carousel-slide","today");
  });

  it("pauses autoplay while the visitor is hovering", () => {
    render(<DealsCarousel />);
    const carousel = screen.getByRole("region", {name:"Fashion and beauty offers"});
    fireEvent.mouseEnter(carousel);
    act(() => vi.advanceTimersByTime(11000));
    expect(active()).toHaveAttribute("data-carousel-slide","fashion");
    fireEvent.mouseLeave(carousel);
    act(() => vi.advanceTimersByTime(5500));
    expect(active()).toHaveAttribute("data-carousel-slide","beauty");
  });

  it("does not autoplay for reduced-motion preferences", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({
      matches: true, media:query, onchange:null, addListener:()=>{}, removeListener:()=>{},
      addEventListener:()=>{}, removeEventListener:()=>{}, dispatchEvent:()=>true,
    }));
    render(<DealsCarousel />);
    act(() => vi.advanceTimersByTime(22000));
    expect(active()).toHaveAttribute("data-carousel-slide","fashion");
    expect(screen.queryByRole("button",{name:"Pause carousel"})).not.toBeInTheDocument();
  });

  it("removes seasonal slides immediately when the active campaign list changes", () => {
    const campaign: SeasonalCampaign = {
      id:"fixture", title:"Seasonal offer", description:"See the verified promotion.",
      url:AMAZON_DEALS_URL, startsAt:"2026-12-18T00:00:00+05:30", endsAt:"2026-12-19T00:00:00+05:30",
      approved:true, approvalSource:"Test only",
    };
    const {rerender} = render(<DealsCarousel campaigns={[campaign]} />);
    fireEvent.click(screen.getByRole("button",{name:"Show Seasonal offer"}));
    expect(active()).toHaveAttribute("data-carousel-slide","campaign-fixture");
    rerender(<DealsCarousel campaigns={[]} />);
    expect(document.querySelector('[data-carousel-slide="campaign-fixture"]')).toBeNull();
    expect(active()).toHaveAttribute("data-carousel-slide","fashion");
  });
});
